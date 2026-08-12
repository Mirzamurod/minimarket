"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Sevimlilar.
 *
 * Data user'ga bog'langan, lekin `persist` kaliti store yaratilganda bir marta
 * belgilanadi — shuning uchun dinamik kalit o'rniga bitta store ichida
 * `byUser` xaritasi saqlanadi. Bu login/logout paytida store'ni qayta
 * yaratish muammosini ham hal qiladi.
 */

const EMPTY: string[] = [];

type WishlistState = {
  byUser: Record<string, string[]>;
  toggle: (userId: string, productId: string) => void;
  remove: (userId: string, productId: string) => void;
  clear: (userId: string) => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      byUser: {},

      toggle: (userId, productId) =>
        set((state) => {
          const current = state.byUser[userId] ?? EMPTY;
          const next = current.includes(productId)
            ? current.filter((id) => id !== productId)
            : [productId, ...current];
          return { byUser: { ...state.byUser, [userId]: next } };
        }),

      remove: (userId, productId) =>
        set((state) => ({
          byUser: {
            ...state.byUser,
            [userId]: (state.byUser[userId] ?? EMPTY).filter(
              (id) => id !== productId,
            ),
          },
        })),

      clear: (userId) =>
        set((state) => ({ byUser: { ...state.byUser, [userId]: [] } })),
    }),
    { name: "minimarket:wishlist" },
  ),
);

/** Tanlangan user'ning sevimlilari. Yangi massiv qaytmasligi uchun EMPTY konstantasi. */
export function useWishlist(userId: string): string[] {
  return useWishlistStore((state) => state.byUser[userId] ?? EMPTY);
}
