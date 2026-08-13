import "server-only";

import { normalize } from "@/lib/search";
import { formatFileSize } from "@/lib/format";
import type {
  Category,
  CategoryTree,
  Product,
  ProductDetail,
  ProductListResponse,
  ProductQuery,
  SearchSuggestResponse,
} from "@/types";

/**
 * `api.soff.uz` bilan ishlash qatlami.
 *
 * Loyihadagi yagona joy — bu yerda tashqi API tili (snake_case, `direction`,
 * ikki xil javob shakli) ichki domen tiplariga o'giriladi. Ikki iste'molchisi
 * bor: Server Component'lar to'g'ridan-to'g'ri chaqiradi, `app/api/*` route
 * handler'lari esa client komponentlar uchun HTTP orqali ochib beradi.
 *
 * API haqida tekshirib aniqlangan qoidalar:
 *  - `direction` deyarli hamma joyda majburiy (yo'q bo'lsa 400);
 *  - `documents/` va `similar/` da oxirgi `/` shart, `four-child` da esa yo'q;
 *  - `category` faqat slug qabul qiladi, id bersa 400;
 *  - `price_from`/`price_to` va `from_page`/`to_page` juft holda ishlaydi;
 *  - `content_extensions` bitta qiymat oladi (vergul bilan yozilsa 0 natija);
 *  - saralash (`ordering`) qo'llab-quvvatlanmaydi;
 *  - `page_size` maksimum 100, `count` esa 10 000 da to'xtaydi.
 */

const BASE = process.env.SOFF_API_URL ?? "https://api.soff.uz";

/** Loyiha ilmiy resurslar vertikali bilan ishlaydi */
const DIRECTION = "file";

/** Turkumlar kamdan-kam o'zgaradi — uzoq keshlanadi */
const CATEGORY_TTL = 3600;
/** Tovar ro'yxatlari tez-tez yangilanadi */
const PRODUCT_TTL = 300;

type Query = Record<string, string | number | undefined>;

async function fetchSoff<T>(
  path: string,
  query: Query = {},
  revalidate = PRODUCT_TTL,
  signal?: AbortSignal,
): Promise<T> {
  const params = new URLSearchParams({ direction: DIRECTION });
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") continue;
    params.set(key, String(value));
  }

  const response = await fetch(`${BASE}${path}?${params}`, {
    next: { revalidate },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Soff API ${path} → ${response.status}`);
  }

  return response.json() as Promise<T>;
}

/**
 * API bir joyda `{count, results}`, boshqa joyda oddiy massiv qaytaradi
 * (masalan `four-child?parent__slug=logopediya` va `similar/`).
 */
function rows<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object" && "results" in payload) {
    const results = (payload as { results?: unknown }).results;
    return Array.isArray(results) ? (results as T[]) : [];
  }
  return [];
}

function count(payload: unknown, fallback: number): number {
  if (payload && typeof payload === "object" && "count" in payload) {
    const value = (payload as { count?: unknown }).count;
    if (typeof value === "number") return value;
  }
  return fallback;
}

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

// ---------------------------------------------------------------------------
// Mapper'lar
// ---------------------------------------------------------------------------

type RawDocument = {
  page_count?: number | null;
  file_size?: string | number | null;
  file_type?: string | null;
};

type RawProduct = {
  id: number;
  slug: string;
  title: string;
  price?: number | string | null;
  discount?: number | null;
  discount_price?: number | string | null;
  seller?: { fullname?: string; first_name?: string; last_name?: string } | null;
  poster_url?: string | null;
  poster?: string | null;
  views_count?: number | null;
  view_count?: number | null;
  document?: RawDocument | null;
  // `same-google-search` hujjat maydonlarini tekis qaytaradi
  file_type?: string | null;
  file_size?: string | number | null;
  page_count?: number | null;
};

function mapDocument(raw: RawProduct): Product["document"] {
  const document = raw.document ?? {};
  const size = document.file_size ?? raw.file_size ?? null;

  return {
    fileType: document.file_type ?? raw.file_type ?? null,
    fileSize: size === null ? null : formatFileSize(size),
    pageCount: document.page_count ?? raw.page_count ?? null,
  };
}

function mapSellerName(seller: RawProduct["seller"]): string {
  if (!seller) return "";
  if (seller.fullname) return seller.fullname;
  return [seller.first_name, seller.last_name].filter(Boolean).join(" ");
}

/**
 * Narx: API `price` (chegirmagacha) va `discount_price` (yakuniy) beradi.
 * `discount` foizi 0 bo'lsa ikkalasi teng — bunda eski narx ko'rsatilmaydi.
 */
function mapPrice(raw: RawProduct): { price: number; oldPrice: number | null } {
  const price = toNumber(raw.price);
  const discounted = toNumber(raw.discount_price ?? raw.price);
  const hasDiscount = toNumber(raw.discount) > 0 && discounted < price;

  return {
    price: discounted || price,
    oldPrice: hasDiscount ? price : null,
  };
}

function mapProduct(raw: RawProduct): Product {
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    ...mapPrice(raw),
    seller: mapSellerName(raw.seller),
    posterUrl: raw.poster_url ?? raw.poster ?? null,
    viewsCount: raw.views_count ?? raw.view_count ?? 0,
    document: mapDocument(raw),
  };
}

type RawCategory = {
  id: number;
  slug: string;
  name: string;
  icon?: string | null;
  image?: string | null;
};

function mapCategory(raw: RawCategory): Category {
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    icon: raw.icon?.trim() || null,
    image: raw.image ?? null,
  };
}

// ---------------------------------------------------------------------------
// Turkumlar
// ---------------------------------------------------------------------------

/**
 * Mega-menyuda har bir turkum ostida ko'rsatiladigan sub-turkumlar soni.
 *
 * Hammasini yuborib bo'lmaydi — jami ~1700 ta turkum bor va bu 116 KB'lik
 * payload bo'lardi. 18 ta uch ustunda olti qator bo'ladi va menyu balandligini
 * chap ustundagi 24 ta bo'limga yaqinlashtiradi.
 */
const MENU_CHILDREN = 18;

export async function getParentCategories(): Promise<Category[]> {
  const payload = await fetchSoff<unknown>("/api/v1/customer/four-child", {}, CATEGORY_TTL);
  return rows<RawCategory>(payload).map(mapCategory);
}

export async function getChildCategories(parentSlug: string): Promise<Category[]> {
  const payload = await fetchSoff<unknown>(
    "/api/v1/customer/four-child",
    { parent__slug: parentSlug },
    CATEGORY_TTL,
  );
  return rows<RawCategory>(payload).map(mapCategory);
}

/**
 * To'liq turkumlar indeksi: 24 ta ota + har birining bolalari (jami ~1700 ta).
 *
 * 24 ta so'rov parallel ketadi va ~0.15 s oladi, natija Next cache'ida bir
 * soat yashaydi. Faqat serverda ishlatiladi — client'ga to'liq holda
 * yuborilmaydi (116 KB), `getCategoryTree` qisqartirilgan variantini beradi.
 */
export async function getCategoryIndex(): Promise<CategoryTree[]> {
  const parents = await getParentCategories();
  const children = await Promise.all(
    parents.map((parent) => getChildCategories(parent.slug)),
  );

  return parents.map((parent, index) => ({
    ...parent,
    children: children[index],
  }));
}

/** Menyu uchun qisqartirilgan daraxt */
export async function getCategoryTree(
  childrenLimit = MENU_CHILDREN,
): Promise<CategoryTree[]> {
  const index = await getCategoryIndex();
  return index.map((parent) => ({
    ...parent,
    children: parent.children.slice(0, childrenLimit),
  }));
}

/** Turkum va uning ota-turkumi — breadcrumb, filtr paneli va sarlavha uchun */
export async function getCategoryPath(
  slug: string,
): Promise<{ parent: Category | null; category: Category } | null> {
  const index = await getCategoryIndex();

  const asParent = index.find((item) => item.slug === slug);
  if (asParent) return { parent: null, category: asParent };

  for (const parent of index) {
    const child = parent.children.find((item) => item.slug === slug);
    if (child) return { parent, category: child };
  }

  return null;
}

// ---------------------------------------------------------------------------
// Tovarlar
// ---------------------------------------------------------------------------

/** API `count`ni shu qiymatda to'xtatadi — undan yuqorisi "10 000+" */
export const COUNT_CAP = 10_000;

export async function queryProducts(
  query: ProductQuery,
  signal?: AbortSignal,
): Promise<ProductListResponse> {
  const { page = 1, limit = 12 } = query;

  const payload = await fetchSoff<unknown>(
    "/api/v1/customer/products/",
    {
      search: query.q,
      category: query.category,
      // Narx va sahifa filtrlari API'da faqat juft holda ishlaydi
      price_from: query.maxPrice !== undefined ? (query.minPrice ?? 0) : undefined,
      price_to: query.maxPrice,
      from_page: query.maxPages !== undefined ? (query.minPages ?? 0) : undefined,
      to_page: query.maxPages,
      content_extensions: query.fileType,
      page,
      page_size: Math.min(limit, 100),
    },
    PRODUCT_TTL,
    signal,
  );

  const items = rows<RawProduct>(payload).map(mapProduct);
  const total = count(payload, items.length);

  return {
    items,
    total,
    page,
    // `count` cheklangani uchun "yana bormi" degan xulosani sahifa
    // to'lganidan chiqaramiz — aks holda 10 000-elementdan keyin to'xtab qolardi
    hasMore: items.length === Math.min(limit, 100) && page * limit < total,
  };
}

type RawDetail = RawProduct & {
  description?: string | null;
  category?: { id: number; name: string; slug: string } | null;
  tag?: { id: number; name: string }[] | null;
  seller?: {
    id?: number;
    fullname?: string;
    first_name?: string;
    last_name?: string;
    image_url?: string | null;
  } | null;
  seller_id?: number | null;
  sold_count?: number | null;
  created_at?: string | null;
  is_original?: boolean | null;
  document?: (RawDocument & { images?: { id: number; image_url: string }[] | null }) | null;
};

/**
 * Tafsilotdagi `category.name` "Taqdimotlar | Biologiya" ko'rinishida keladi —
 * ota va bola turkum bitta satrda. Ularni ajratamiz.
 */
function splitCategoryName(name: string): { parent: string | null; name: string } {
  const parts = name.split("|").map((part) => part.trim());
  if (parts.length < 2) return { parent: null, name };
  return { parent: parts[0], name: parts.slice(1).join(" | ") };
}

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  let raw: RawDetail;
  try {
    // Oxirgi `/` bo'lmasa API 301 qaytaradi
    raw = await fetchSoff<RawDetail>(`/api/v1/customer/documents/${slug}/`, {}, PRODUCT_TTL);
  } catch {
    return null;
  }

  const base = mapProduct(raw);
  const category = raw.category ? splitCategoryName(raw.category.name) : null;

  return {
    ...base,
    description: raw.description ?? "",
    category: raw.category
      ? { slug: raw.category.slug, name: category!.name, parent: category!.parent }
      : null,
    images: (raw.document?.images ?? []).map((image) => image.image_url).filter(Boolean),
    tags: (raw.tag ?? []).map((tag) => ({ id: tag.id, name: tag.name })),
    sellerProfile: raw.seller
      ? {
          id: raw.seller.id ?? raw.seller_id ?? 0,
          name: mapSellerName(raw.seller),
          imageUrl: raw.seller.image_url ?? null,
        }
      : null,
    soldCount: raw.sold_count ?? 0,
    createdAt: raw.created_at ?? null,
    isOriginal: Boolean(raw.is_original),
  };
}

export async function getSimilarProducts(slug: string, limit = 8): Promise<Product[]> {
  try {
    const payload = await fetchSoff<unknown>(
      `/api/v1/customer/similar/${slug}/`,
      {},
      PRODUCT_TTL,
    );
    return rows<RawProduct>(payload).map(mapProduct).slice(0, limit);
  } catch {
    // O'xshashlar sahifaning ikkinchi darajali qismi — xatosi butun
    // sahifani yiqitmasligi kerak (API bu yerda 502 qaytargan holatlar bor)
    return [];
  }
}

export async function getLastAdded(): Promise<Product[]> {
  const payload = await fetchSoff<unknown>("/api/v1/customer/last-added/", {}, PRODUCT_TTL);
  return rows<RawProduct>(payload).map(mapProduct);
}

/** Savat va sevimlilar uchun — store'da faqat slug'lar saqlanadi */
export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  const found = await Promise.all(slugs.map((slug) => getProduct(slug)));
  return found.filter((product): product is ProductDetail => product !== null);
}

// ---------------------------------------------------------------------------
// Qidiruv
// ---------------------------------------------------------------------------

const SUGGEST_QUERY_LIMIT = 6;
const SUGGEST_CATEGORY_LIMIT = 4;
const SUGGEST_PRODUCT_LIMIT = 4;

type RawSearchResult = RawProduct & {
  category_data?: { category?: string; parent?: string; slug?: string } | null;
};

/**
 * Qidiruv qatoriga yoziladigan tayyor iboralar.
 *
 * Ikki manbadan yig'iladi:
 *  1. "turkum + bo'lim" juftliklari ("Biologiya testlar") — natijalarning
 *     `category_data`sidan; ular pastdagi kartalarni takrorlamaydi va
 *     qidiruvni toraytirishga yordam beradi;
 *  2. eng qisqa sarlavhalar — qolgan joylarni to'ldiradi (bu yerdagi
 *     sarlavhalar uzun bo'lgani uchun qisqalari o'qishga qulayroq).
 *
 * Ikkala manbada ham faqat yozilgan matnni **o'z ichiga olgan** iboralar
 * qoladi: API qidiruvi tavsif bo'yicha ham topgani uchun natijalar orasida
 * so'rovga aloqasi yo'q turkumlar uchraydi va ular taklif sifatida
 * chalg'ituvchi bo'lardi.
 */
function suggestQueries(results: RawSearchResult[], query: string): string[] {
  const output: string[] = [];
  const seen = new Set<string>();

  const push = (value: string) => {
    const key = normalize(value);
    if (!key || !key.includes(query)) return;
    if (seen.has(key) || output.length >= SUGGEST_QUERY_LIMIT) return;
    seen.add(key);
    output.push(value);
  };

  for (const item of results) {
    const data = item.category_data;
    if (data?.category && data.parent) {
      push(`${data.category} ${data.parent.toLowerCase()}`);
    }
  }

  const byLength = [...results].sort((a, b) => a.title.length - b.title.length);
  for (const item of byLength) push(item.title);

  return output;
}

export async function suggest(q: string, signal?: AbortSignal): Promise<SearchSuggestResponse> {
  const query = normalize(q);
  if (!query) return { queries: [], categories: [], products: [] };

  // Turkumlar API'da qidirilmaydi — indeks keshlangani uchun moslikni
  // shu yerda o'zimiz topamiz.
  const [payload, index] = await Promise.all([
    fetchSoff<unknown>(
      "/api/v1/customer/same-google-search/",
      { search: q, limit: 12, page: 1 },
      PRODUCT_TTL,
      signal,
    ).catch(() => null),
    getCategoryIndex(),
  ]);

  const results = rows<RawSearchResult>(payload);

  const categories: SearchSuggestResponse["categories"] = [];
  for (const parent of index) {
    for (const child of parent.children) {
      if (categories.length >= SUGGEST_CATEGORY_LIMIT) break;
      if (!normalize(child.name).includes(query)) continue;
      categories.push({
        id: child.id,
        slug: child.slug,
        name: child.name,
        parentName: parent.name,
      });
    }
  }
  if (categories.length < SUGGEST_CATEGORY_LIMIT) {
    for (const parent of index) {
      if (categories.length >= SUGGEST_CATEGORY_LIMIT) break;
      if (!normalize(parent.name).includes(query)) continue;
      categories.push({
        id: parent.id,
        slug: parent.slug,
        name: parent.name,
        parentName: null,
      });
    }
  }

  return {
    queries: suggestQueries(results, query),
    categories,
    products: results.slice(0, SUGGEST_PRODUCT_LIMIT).map((raw) => {
      const product = mapProduct(raw);
      return {
        id: product.id,
        slug: product.slug,
        title: product.title,
        price: product.price,
        posterUrl: product.posterUrl,
      };
    }),
  };
}

// ---------------------------------------------------------------------------
// Bosh sahifa
// ---------------------------------------------------------------------------

/** Bosh sahifadagi turkum bo'limlari */
export const HOME_CATEGORIES = ["taqdimotlar", "kurs-ishlari", "testlar"] as const;

export async function getHomeSections() {
  const [fresh, ...sections] = await Promise.all([
    getLastAdded(),
    ...HOME_CATEGORIES.map((slug) => queryProducts({ category: slug, limit: 10 })),
  ]);

  return {
    fresh,
    sections: HOME_CATEGORIES.map((slug, index) => ({
      slug,
      items: sections[index].items,
    })),
  };
}
