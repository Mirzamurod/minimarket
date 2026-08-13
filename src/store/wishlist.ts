"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Sevimlilar — tovar slug'lari ro'yxati.
 *
 * Data user'ga bog'langan, lekin `persist` kaliti store yaratilganda bir marta
 * belgilanadi — shuning uchun dinamik kalit o'rniga bitta store ichida
 * `byUser` xaritasi saqlanadi. Bu login/logout paytida store'ni qayta
 * yaratish muammosini ham hal qiladi.
 */

const EMPTY: string[] = [];

type WishlistState = {
  byUser: Record<string, string[]>;
  toggle: (userId: string, slug: string) => void;
  remove: (userId: string, slug: string) => void;
  clear: (userId: string) => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      byUser: {},

      toggle: (userId, slug) =>
        set((state) => {
          const current = state.byUser[userId] ?? EMPTY;
          const next = current.includes(slug)
            ? current.filter((item) => item !== slug)
            : [slug, ...current];
          return { byUser: { ...state.byUser, [userId]: next } };
        }),

      remove: (userId, slug) =>
        set((state) => ({
          byUser: {
            ...state.byUser,
            [userId]: (state.byUser[userId] ?? EMPTY).filter(
              (item) => item !== slug,
            ),
          },
        })),

      clear: (userId) =>
        set((state) => ({ byUser: { ...state.byUser, [userId]: [] } })),
    }),
    { name: "soff:wishlist:v2" },
  ),
);

/** Tanlangan user'ning sevimlilari. Yangi massiv qaytmasligi uchun EMPTY konstantasi. */
export function useWishlist(userId: string): string[] {
  return useWishlistStore((state) => state.byUser[userId] ?? EMPTY);
}
