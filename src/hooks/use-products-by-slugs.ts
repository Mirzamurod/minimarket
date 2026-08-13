"use client";

import { useQuery } from "@tanstack/react-query";
import type { Product } from "@/types";

/**
 * Savat va sevimlilar uchun tovar ma'lumotlari.
 * Store'da faqat slug'lar bor — qolganini serverdan olamiz.
 */
export function useProductsBySlugs(slugs: string[]) {
  // Kalit tartibga bog'liq bo'lmasin — aks holda savatdagi tartib
  // o'zgarganda keraksiz qayta so'rov ketadi.
  const key = [...slugs].sort().join(",");

  return useQuery({
    queryKey: ["products-batch", key],
    queryFn: async ({ signal }) => {
      const response = await fetch(
        `/api/products/batch?slugs=${encodeURIComponent(key)}`,
        { signal },
      );
      if (!response.ok) throw new Error("Mahsulotlarni yuklab bo'lmadi");
      return (await response.json()) as Product[];
    },
    enabled: slugs.length > 0,
  });
}
