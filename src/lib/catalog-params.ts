import type { ProductQuery } from "@/types";

/**
 * Katalog filtrlari URL'da saqlanadi — link ulashilganda holat to'liq tiklanadi
 * va Server Component birinchi sahifani o'sha filtrlar bilan chizadi.
 *
 * Filtrlar to'plami API imkoniyatiga qarab tanlangan (tekshirib aniqlangan):
 *  - turkum, narx oralig'i, fayl turi va sahifalar soni — API qo'llab-quvvatlaydi;
 *  - saralash yo'q, chunki `ordering` parametri e'tiborga olinmaydi.
 */

/**
 * Bir sahifadagi tovarlar soni.
 *
 * Bu konstanta shu yerda turishi shart: uni `"use client"` modulidan eksport
 * qilib, Server Component'da ishlatib bo'lmaydi — client chegarasidan o'tgan
 * eksportlar serverda haqiqiy qiymat emas, client-reference bo'lib keladi.
 */
export const PAGE_SIZE = 12;

/**
 * Fayl turi filtri.
 *
 * API `content_extensions` ga faqat bitta qiymat qabul qiladi — vergul bilan
 * yozilsa 0 natija qaytaradi. Shu sabab bu filtr ko'p tanlovli emas.
 */
export const FILE_TYPES = [".pptx", ".docx", ".pdf", ".doc", ".ppt"] as const;

/** Hujjat hajmi bo'yicha tayyor oraliqlar */
export const PAGE_RANGES = [
  { id: "1-15", min: 1, max: 15 },
  { id: "16-40", min: 16, max: 40 },
  { id: "41-500", min: 41, max: 500 },
] as const;

export type CatalogFilters = {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  fileType?: string;
  /** `PAGE_RANGES` dagi id */
  pages?: string;
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function toNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseFilters(params: RawParams): CatalogFilters {
  const fileType = first(params.fileType);
  const pages = first(params.pages);

  return {
    q: first(params.q) || undefined,
    category: first(params.category) || undefined,
    minPrice: toNumber(first(params.minPrice)),
    maxPrice: toNumber(first(params.maxPrice)),
    fileType: FILE_TYPES.includes(fileType as (typeof FILE_TYPES)[number])
      ? fileType
      : undefined,
    pages: PAGE_RANGES.some((range) => range.id === pages) ? pages : undefined,
  };
}

/** Filtrlarni URL query-string'ga aylantirish (bo'sh qiymatlar yozilmaydi) */
export function filtersToQuery(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.fileType) params.set("fileType", filters.fileType);
  if (filters.pages) params.set("pages", filters.pages);
  return params.toString();
}

/** `queryProducts` uchun ko'rinish */
export function toProductQuery(
  filters: CatalogFilters,
  page: number,
  limit: number,
): ProductQuery {
  const range = PAGE_RANGES.find((item) => item.id === filters.pages);

  return {
    q: filters.q,
    category: filters.category,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    minPages: range?.min,
    maxPages: range?.max,
    fileType: filters.fileType,
    page,
    limit,
  };
}

/** Qidiruv so'zi va turkumdan tashqari biror filtr qo'yilganmi */
export function hasActiveFilters(filters: CatalogFilters): boolean {
  return (
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.fileType !== undefined ||
    filters.pages !== undefined
  );
}
