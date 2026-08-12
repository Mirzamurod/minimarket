"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { api, toSearchParams } from "@/lib/api-client";
import { PAGE_SIZE, type CatalogFilters } from "@/lib/catalog-params";
import type { ProductListResponse } from "@/types";

/**
 * Katalog uchun "ko'proq yuklash".
 *
 * Birinchi sahifani Server Component beradi (`initialData`) — sahifa darhol
 * to'liq chiziladi, keyingi sahifalar client'da yuklanadi.
 */
export function useInfiniteProducts(
  filters: CatalogFilters,
  initialPage?: ProductListResponse,
) {
  return useInfiniteQuery({
    queryKey: ["products", filters],
    queryFn: ({ pageParam, signal }) => {
      const params = toSearchParams({
        ...filters,
        page: pageParam,
        limit: PAGE_SIZE,
      });
      return api.products(params, signal);
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialData: initialPage
      ? { pages: [initialPage], pageParams: [1] }
      : undefined,
  });
}
