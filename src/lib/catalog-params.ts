import type { ProductQuery, SortOption } from "@/types";

/**
 * Katalog filtrlari URL'da saqlanadi — link ulashilganda holat to'liq tiklanadi
 * va Server Component birinchi sahifani o'sha filtrlar bilan chizadi.
 *
 * Bu yerda URL ↔ filtr obyekti o'girish bir joyda jamlangan: server sahifasi
 * ham, client komponent ham shu funksiyalardan foydalanadi.
 */

/**
 * Bir sahifadagi tovarlar soni.
 *
 * Bu konstanta shu yerda turishi shart: uni `"use client"` modulidan eksport
 * qilib, Server Component'da ishlatib bo'lmaydi — client chegarasidan o'tgan
 * eksportlar serverda haqiqiy qiymat emas, client-reference bo'lib keladi.
 */
export const PAGE_SIZE = 12;

export const SORT_OPTIONS: SortOption[] = [
  "relevance",
  "price-asc",
  "price-desc",
  "rating",
  "new",
];

export type CatalogFilters = {
  q?: string;
  category?: string;
  brand: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  sort: SortOption;
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function toNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseFilters(params: RawParams): CatalogFilters {
  const sort = first(params.sort) as SortOption | undefined;

  return {
    q: first(params.q) || undefined,
    category: first(params.category) || undefined,
    brand: toArray(params.brand),
    minPrice: toNumber(first(params.minPrice)),
    maxPrice: toNumber(first(params.maxPrice)),
    rating: toNumber(first(params.rating)),
    sort: sort && SORT_OPTIONS.includes(sort) ? sort : "relevance",
  };
}

/** Filtrlarni URL query-string'ga aylantirish (default qiymatlar yozilmaydi) */
export function filtersToQuery(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  filters.brand.forEach((brand) => params.append("brand", brand));
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.rating !== undefined) params.set("rating", String(filters.rating));
  if (filters.sort !== "relevance") params.set("sort", filters.sort);
  return params.toString();
}

/** `queryProducts` uchun ko'rinish */
export function toProductQuery(
  filters: CatalogFilters,
  page: number,
  limit: number,
): ProductQuery {
  return { ...filters, page, limit };
}

/** Qidiruv so'zi va turkumdan tashqari biror filtr qo'yilganmi */
export function hasActiveFilters(filters: CatalogFilters): boolean {
  return (
    filters.brand.length > 0 ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.rating !== undefined
  );
}
