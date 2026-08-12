"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { SearchSuggestResponse } from "@/types";

const EMPTY: SearchSuggestResponse = {
  queries: [],
  categories: [],
  products: [],
};

/** Qiymat o'zgarishini kechiktirish — har harfda so'rov ketmasligi uchun */
export function useDebounced<T>(value: T, ms = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);

  return debounced;
}

/**
 * Qidiruv taklifi.
 *
 * Aynan shu joy uchun TanStack Query kerak bo'ldi:
 *  - har `q` uchun cache — orqaga o'chirilganda qayta so'rov ketmaydi;
 *  - `keepPreviousData` — yangi natija kelguncha dropdown bo'shab, sakramaydi;
 *  - eski so'rovlar `signal` orqali bekor qilinadi (race condition yo'q).
 */
export function useSearchSuggest(query: string) {
  const debouncedQuery = useDebounced(query.trim(), 300);

  const { data, isFetching, isError } = useQuery({
    queryKey: ["search-suggest", debouncedQuery],
    queryFn: ({ signal }) => api.suggest(debouncedQuery, signal),
    enabled: debouncedQuery.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });

  return {
    data: debouncedQuery ? (data ?? EMPTY) : EMPTY,
    isFetching: Boolean(debouncedQuery) && isFetching,
    isError,
    /** Debounce hali tugamagan — foydalanuvchi yozishda davom etyapti */
    isPending: query.trim() !== debouncedQuery,
  };
}
