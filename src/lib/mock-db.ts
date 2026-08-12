import "server-only";

import categoriesJson from "@/mock/categories.json";
import productsJson from "@/mock/products.json";
import usersJson from "@/mock/users.json";
import ordersJson from "@/mock/orders.json";
import { matchesAny, normalize } from "@/lib/search";
import type {
  Category,
  CategoryTree,
  Order,
  Product,
  ProductListResponse,
  ProductQuery,
  SearchSuggestResponse,
  SortOption,
  User,
} from "@/types";

/**
 * Mock "ma'lumotlar bazasi".
 *
 * Bu modul faqat serverda ishlaydi (`server-only`). Ikki xil iste'molchisi bor:
 *  - Server Component'lar bu funksiyalarni to'g'ridan-to'g'ri chaqiradi
 *    (o'z API'siga HTTP so'rov yubormaslik uchun — bu Next'ning tavsiyasi);
 *  - `app/api/*` route handler'lari xuddi shu funksiyalarni HTTP orqali ochib beradi,
 *    va ulardan client komponentlar (qidiruv, "ko'proq yuklash") foydalanadi.
 */

const categories = categoriesJson as Category[];
const products = productsJson as Product[];
const users = usersJson as (User & { password: string })[];
const orders = ordersJson as Order[];

/** Route handler'larda sun'iy kechikish — skeleton/loading holatlari ko'rinishi uchun */
export function delay(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Kategoriyalar
// ---------------------------------------------------------------------------

export function getCategories(): Category[] {
  return categories;
}

export function getCategoryTree(): CategoryTree[] {
  return categories
    .filter((c) => c.parentId === null)
    .map((parent) => ({
      ...parent,
      children: categories.filter((c) => c.parentId === parent.id),
    }));
}

export function getCategory(idOrSlug: string): Category | undefined {
  return categories.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
}

/** Ota-kategoriya berilsa — o'zi va barcha bolalarining id'lari */
function categoryScope(idOrSlug: string): string[] {
  const category = getCategory(idOrSlug);
  if (!category) return [];
  const children = categories
    .filter((c) => c.parentId === category.id)
    .map((c) => c.id);
  return [category.id, ...children];
}

/** Kategoriya + uning ota-kategoriyasi (breadcrumb va suggest uchun) */
export function getCategoryPath(
  idOrSlug: string,
): { parent: Category | null; category: Category } | null {
  const category = getCategory(idOrSlug);
  if (!category) return null;
  const parent = category.parentId ? (getCategory(category.parentId) ?? null) : null;
  return { parent, category };
}

// ---------------------------------------------------------------------------
// Tovarlar
// ---------------------------------------------------------------------------

export function getProduct(idOrSlug: string): Product | undefined {
  return products.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
}

/** Tovar qidiruvga mos keladimi — nomi, brendi va kategoriyasi bo'yicha */
function productMatchesQuery(product: Product, q: string): boolean {
  const category = getCategory(product.categoryId);
  return matchesAny(
    [
      product.title.uz,
      product.title.ru,
      product.brand,
      category?.name.uz ?? "",
      category?.name.ru ?? "",
    ],
    q,
  );
}

function sortProducts(list: Product[], sort: SortOption): Product[] {
  const sorted = [...list];
  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "rating":
      return sorted.sort((a, b) => b.rating - a.rating);
    case "new":
      return sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    case "relevance":
    default:
      // Mosligi teng bo'lganda ommaboplar va reytingi yuqorilari oldinga
      return sorted.sort(
        (a, b) =>
          Number(b.isPopular) - Number(a.isPopular) || b.rating - a.rating,
      );
  }
}

export function queryProducts(query: ProductQuery): ProductListResponse {
  const {
    q,
    category,
    brand,
    minPrice,
    maxPrice,
    rating,
    sort = "relevance",
    page = 1,
    limit = 12,
  } = query;

  // 1-bosqich: brend filtridan tashqari hamma filtr — brend facet'ini
  // shu to'plamdan hisoblaymiz (aks holda bitta brend tanlangach
  // qolganlari ro'yxatdan yo'qolib qolardi).
  const scope = category ? categoryScope(category) : null;
  const base = products.filter((p) => {
    if (scope && !scope.includes(p.categoryId)) return false;
    if (q && !productMatchesQuery(p, q)) return false;
    if (rating !== undefined && p.rating < rating) return false;
    if (minPrice !== undefined && p.price < minPrice) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false;
    return true;
  });

  const brandCounts = new Map<string, number>();
  for (const p of base) {
    brandCounts.set(p.brand, (brandCounts.get(p.brand) ?? 0) + 1);
  }

  // Narx chegaralari brend/narx filtrlarisiz hisoblanadi — slayder chegarasi
  // foydalanuvchi narxni o'zgartirganda sakramasligi uchun.
  const priceScope = products.filter((p) => {
    if (scope && !scope.includes(p.categoryId)) return false;
    if (q && !productMatchesQuery(p, q)) return false;
    return true;
  });
  const prices = priceScope.map((p) => p.price);

  const filtered =
    brand && brand.length > 0 ? base.filter((p) => brand.includes(p.brand)) : base;

  const sorted = sortProducts(filtered, sort);
  const start = (page - 1) * limit;
  const items = sorted.slice(start, start + limit);

  return {
    items,
    total: sorted.length,
    page,
    hasMore: start + items.length < sorted.length,
    facets: {
      brands: [...brandCounts.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
      priceRange: {
        min: prices.length ? Math.min(...prices) : 0,
        max: prices.length ? Math.max(...prices) : 0,
      },
    },
  };
}

/** Bir kategoriyadagi, narxi yaqin tovarlar */
export function getSimilarProducts(idOrSlug: string, limit = 4): Product[] {
  const product = getProduct(idOrSlug);
  if (!product) return [];
  return products
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .sort(
      (a, b) =>
        Math.abs(a.price - product.price) - Math.abs(b.price - product.price),
    )
    .slice(0, limit);
}

export function getProductsByIds(ids: string[]): Product[] {
  return ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));
}

/** Bosh sahifa bo'limlari */
export function getHomeSections() {
  return {
    popular: sortProducts(
      products.filter((p) => p.isPopular),
      "rating",
    ).slice(0, 10),
    discounted: products
      .filter((p) => p.oldPrice !== null)
      .sort((a, b) => a.price / a.oldPrice! - b.price / b.oldPrice!)
      .slice(0, 10),
    fresh: products.filter((p) => p.isNew).slice(0, 10),
  };
}

// ---------------------------------------------------------------------------
// Qidiruv taklifi (dropdown uchun): maks. 4 kategoriya + 4 tovar
// ---------------------------------------------------------------------------

/** Takliflar ro'yxatidagi iboralar soni */
const SUGGEST_QUERY_LIMIT = 6;

/**
 * Qidiruv qatoriga yoziladigan tayyor iboralar.
 *
 * Ikki manbadan yig'iladi:
 *  1. brend + sub-turkum ("Apple quloqchinlar") — foydalanuvchi brendni yozsa,
 *     u qaysi bo'limlarda uchrashini bir qarashda ko'radi;
 *  2. tovar nomlari — qolgan joylarni to'ldiradi.
 *
 * Birinchisi oldinda, chunki u pastdagi tovar kartalarini takrorlamaydi va
 * qidiruvni toraytirishga yordam beradi.
 */
function suggestQueries(matched: Product[], query: string): string[] {
  const result: string[] = [];
  const seen = new Set<string>();

  const push = (value: string) => {
    const key = normalize(value);
    if (!key || seen.has(key) || result.length >= SUGGEST_QUERY_LIMIT) return;
    seen.add(key);
    result.push(value);
  };

  // Brend so'rovga mos kelsa — o'sha brend uchraydigan turkumlar bilan juftlaymiz
  const brandCategoryPairs = new Map<string, Set<string>>();
  for (const product of matched) {
    if (!matchesAny([product.brand], query)) continue;
    const category = getCategory(product.categoryId);
    if (!category) continue;
    if (!brandCategoryPairs.has(product.brand)) {
      brandCategoryPairs.set(product.brand, new Set());
    }
    brandCategoryPairs.get(product.brand)!.add(category.name.uz);
  }

  for (const [brand, categories] of brandCategoryPairs) {
    for (const category of categories) {
      push(`${brand} ${category.toLowerCase()}`);
    }
  }

  for (const product of matched) push(product.title.uz);

  return result;
}

export function suggest(q: string): SearchSuggestResponse {
  const query = normalize(q);
  if (!query) return { queries: [], categories: [], products: [] };

  const matchedCategories = categories
    .filter((c) => matchesAny([c.name.uz, c.name.ru], query))
    // Sub-kategoriyalar aniqroq natija beradi — ular oldinda tursin
    .sort((a, b) => Number(Boolean(b.parentId)) - Number(Boolean(a.parentId)))
    .slice(0, 4)
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      parentName: c.parentId ? (getCategory(c.parentId)?.name ?? null) : null,
    }));

  const matched = sortProducts(
    products.filter((p) => productMatchesQuery(p, query)),
    "relevance",
  );

  const matchedProducts = matched.slice(0, 4).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    price: p.price,
    images: p.images,
  }));

  return {
    queries: suggestQueries(matched, query),
    categories: matchedCategories,
    products: matchedProducts,
  };
}

// ---------------------------------------------------------------------------
// Userlar va buyurtmalar
// ---------------------------------------------------------------------------

/** Parolni tashqariga chiqarmaslik uchun — faqat kerakli maydonlar */
function toPublicUser(user: User & { password: string }): User {
  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
  };
}

/** Telefon + parol tekshiruvi. Faqat `auth.ts` dan chaqiriladi. */
export function verifyCredentials(phone: string, password: string): User | null {
  const digits = phone.replace(/\D/g, "");
  const user = users.find(
    (u) => u.phone.replace(/\D/g, "") === digits && u.password === password,
  );
  return user ? toPublicUser(user) : null;
}

export function getUser(id: string): User | undefined {
  const user = users.find((u) => u.id === id);
  return user ? toPublicUser(user) : undefined;
}

export function getOrders(userId: string): Order[] {
  return orders
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
