/**
 * Domen tiplari — `api.soff.uz` javoblariga moslangan.
 *
 * API maydonlari `snake_case` da va bir nechta joyda bir xil narsa turlicha
 * ataladi (`views_count` / `view_count`, `poster_url` / `poster`). Shu sabab
 * tashqi shakl `lib/soff-api.ts` ichidagi mapper'larda shu tiplarga
 * o'giriladi — komponentlar API'ning o'ziga qarab qolmaydi.
 */

/** API'dagi uchta vertikal. Loyiha `file` — ilmiy resurslar bilan ishlaydi. */
export type Direction = "file" | "video" | "3d";

/**
 * Interfeys tili.
 *
 * Kontent tarjima qilinmaydi: API `Vary: Accept-Language` e'lon qilsa ham
 * `uz`/`ru`/`en` uchun bir xil o'zbekcha matn qaytaradi. Shu sabab tarjima
 * faqat interfeys satrlariga tegishli.
 */
export type Locale = "uz" | "ru";

export type Category = {
  id: number;
  slug: string;
  name: string;
  /** Lucide ikonka nomi yoki FontAwesome klassi — `CategoryIcon` ikkalasini tushunadi */
  icon: string | null;
  image: string | null;
};

/** Sub-turkumlari ichiga joylangan ko'rinish — mega-menyu va filtr paneli uchun */
export type CategoryTree = Category & {
  children: Category[];
};

/** Hujjatning texnik ma'lumotlari — jismoniy tovardagi "xarakteristikalar" o'rnida */
export type DocumentMeta = {
  /** ".pptx", ".docx", ".pdf" */
  fileType: string | null;
  /** API bu maydonni goh "7.3 MB" matni, goh bayt soni bilan qaytaradi */
  fileSize: string | null;
  pageCount: number | null;
};

export type Product = {
  id: number;
  /** Barcha havolalar va savat/sevimlilar kaliti — API tafsilotni slug bo'yicha beradi */
  slug: string;
  title: string;
  /** Chegirma hisobga olingan yakuniy narx */
  price: number;
  /** Chegirmagacha bo'lgan narx; chegirma yo'q bo'lsa null */
  oldPrice: number | null;
  /** Sotuvchining to'liq ismi — jismoniy tovardagi "brend" o'rnida */
  seller: string;
  posterUrl: string | null;
  viewsCount: number;
  document: DocumentMeta;
};

export type ProductTag = {
  id: number;
  name: string;
};

export type Seller = {
  id: number;
  name: string;
  imageUrl: string | null;
};

export type ProductDetail = Product & {
  /** API'dan HTML ko'rinishida keladi */
  description: string;
  /** Turkum yo'li: `{ parent: "Taqdimotlar", name: "Biologiya" }` */
  category: { slug: string; name: string; parent: string | null } | null;
  /** Hujjat sahifalarining oldindan ko'rish rasmlari — galereya shu yerdan */
  images: string[];
  tags: ProductTag[];
  sellerProfile: Seller | null;
  soldCount: number;
  /** ISO sana */
  createdAt: string | null;
  isOriginal: boolean;
};

export type ProductQuery = {
  q?: string;
  /** Turkum **slug**'i — API id qabul qilmaydi (400 qaytaradi) */
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minPages?: number;
  maxPages?: number;
  /** Bitta kengaytma, masalan ".docx" — API vergul bilan ajratilganini tushunmaydi */
  fileType?: string;
  page?: number;
  limit?: number;
};

export type ProductListResponse = {
  items: Product[];
  /** API `count`ni 10 000 da to'xtatadi — undan yuqorisi taxminiy */
  total: number;
  page: number;
  hasMore: boolean;
};

/** Qidiruv dropdown javobi: matn takliflari + turkumlar + tovarlar */
export type SearchSuggestResponse = {
  /** Tayyor qidiruv iboralari (maks. 6 ta) */
  queries: string[];
  categories: {
    id: number;
    slug: string;
    name: string;
    /** "Taqdimotlar" ko'rinishidagi ota-turkum nomi */
    parentName: string | null;
  }[];
  products: Pick<Product, "id" | "slug" | "title" | "price" | "posterUrl">[];
};

export type User = {
  id: string;
  phone: string;
  name: string;
  email: string;
  avatar: string;
};

export type OrderStatus = "delivered" | "shipping" | "cancelled";

export type OrderItem = {
  /** Tovar slug'i */
  slug: string;
  title: string;
  image: string | null;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  userId: string;
  /** ISO sana */
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
};

export type CartItem = {
  slug: string;
  quantity: number;
};
