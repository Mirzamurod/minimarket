import type {
  CategoryTree,
  ProductListResponse,
  SearchSuggestResponse,
} from "@/types";

/**
 * Client tomonidagi API chaqiruvlari.
 *
 * Bular loyihaning o'z `app/api/*` route'lariga boradi, to'g'ridan-to'g'ri
 * `api.soff.uz` ga emas: shu qatlam tashqi API'ning majburiy `direction`
 * parametri va snake_case javoblarini yashiradi, keshni serverda ushlab
 * turadi. Server Component'lar esa `lib/soff-api.ts` dan foydalanadi.
 */

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`So'rov bajarilmadi: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

/** Filtrlarni URLSearchParams'ga aylantirish (bo'sh qiymatlar tushib qoladi) */
export function toSearchParams(
  filters: Record<string, string | number | string[] | undefined | null>,
): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, item));
    } else {
      params.set(key, String(value));
    }
  }
  return params;
}

export const api = {
  suggest(q: string, signal?: AbortSignal): Promise<SearchSuggestResponse> {
    return fetchJson(`/api/search/suggest?q=${encodeURIComponent(q)}`, signal);
  },

  products(
    params: URLSearchParams,
    signal?: AbortSignal,
  ): Promise<ProductListResponse> {
    return fetchJson(`/api/products?${params.toString()}`, signal);
  },

  categories(signal?: AbortSignal): Promise<CategoryTree[]> {
    return fetchJson("/api/categories", signal);
  },
};
