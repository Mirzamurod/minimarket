/** Ikki tilli matn — mock data uz va ru da saqlanadi */
export type Localized = {
  uz: string;
  ru: string;
};

export type Locale = keyof Localized;

export type Category = {
  id: string;
  slug: string;
  name: Localized;
  icon: string;
  /** Ota-kategoriya id'si; ota-kategoriyalarda null */
  parentId: string | null;
};

/** Sub-kategoriyalari ichiga joylangan ko'rinish — mega-menyu uchun */
export type CategoryTree = Category & {
  children: Category[];
};

export type ProductSpec = {
  name: Localized;
  value: Localized;
};

export type Product = {
  id: string;
  slug: string;
  title: Localized;
  description: Localized;
  brand: string;
  categoryId: string;
  price: number;
  /** Chegirmadan oldingi narx; chegirma yo'q bo'lsa null */
  oldPrice: number | null;
  rating: number;
  reviewsCount: number;
  images: string[];
  specs: ProductSpec[];
  isNew: boolean;
  isPopular: boolean;
};

export type SortOption =
  | "relevance"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "new";

export type ProductQuery = {
  q?: string;
  category?: string;
  brand?: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  sort?: SortOption;
  page?: number;
  limit?: number;
};

export type ProductListResponse = {
  items: Product[];
  total: number;
  page: number;
  hasMore: boolean;
  /** Joriy filtrga mos keluvchi brendlar va narx chegaralari — filtr paneli uchun */
  facets: {
    brands: { name: string; count: number }[];
    priceRange: { min: number; max: number };
  };
};

/** Qidiruv dropdown javobi: matn takliflari + kategoriyalar + tovarlar */
export type SearchSuggestResponse = {
  /** Tayyor qidiruv iboralari, masalan "apple quloqchinlar" (maks. 6 ta) */
  queries: string[];
  categories: {
    id: string;
    slug: string;
    name: Localized;
    /** "Texnika › Noutbuklar" ko'rinishidagi yo'l */
    parentName: Localized | null;
  }[];
  products: Pick<Product, "id" | "slug" | "title" | "price" | "images">[];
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
  productId: string;
  title: Localized;
  image: string;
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
  productId: string;
  quantity: number;
};
