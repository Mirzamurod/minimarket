"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types";

/**
 * Savat.
 *
 * Kalit sifatida tovar **slug**'i saqlanadi: Soff API tafsilotni aynan slug
 * bo'yicha beradi, shuning uchun id'ni saqlash keraksiz o'girishga olib kelardi.
 */

const EMPTY: CartItem[] = [];

export const GUEST_ID = "guest";

type CartState = {
  byUser: Record<string, CartItem[]>;
  add: (userId: string, slug: string, quantity?: number) => void;
  setQuantity: (userId: string, slug: string, quantity: number) => void;
  remove: (userId: string, slug: string) => void;
  clear: (userId: string) => void;
  /** Login paytida mehmon savatini user savatiga qo'shish */
  mergeGuestInto: (userId: string) => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      byUser: {},

      add: (userId, slug, quantity = 1) =>
        set((state) => {
          const current = state.byUser[userId] ?? EMPTY;
          const existing = current.find((item) => item.slug === slug);
          const next = existing
            ? current.map((item) =>
                item.slug === slug
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              )
            : [...current, { slug, quantity }];
          return { byUser: { ...state.byUser, [userId]: next } };
        }),

      setQuantity: (userId, slug, quantity) =>
        set((state) => {
          const current = state.byUser[userId] ?? EMPTY;
          const next =
            quantity <= 0
              ? current.filter((item) => item.slug !== slug)
              : current.map((item) =>
                  item.slug === slug ? { ...item, quantity } : item,
                );
          return { byUser: { ...state.byUser, [userId]: next } };
        }),

      remove: (userId, slug) =>
        set((state) => ({
          byUser: {
            ...state.byUser,
            [userId]: (state.byUser[userId] ?? EMPTY).filter(
              (item) => item.slug !== slug,
            ),
          },
        })),

      clear: (userId) =>
        set((state) => ({ byUser: { ...state.byUser, [userId]: [] } })),

      mergeGuestInto: (userId) =>
        set((state) => {
          const guest = state.byUser[GUEST_ID] ?? EMPTY;
          if (guest.length === 0) return state;

          const merged = [...(state.byUser[userId] ?? EMPTY)];
          for (const item of guest) {
            const existing = merged.find((m) => m.slug === item.slug);
            if (existing) existing.quantity += item.quantity;
            else merged.push({ ...item });
          }

          return {
            byUser: { ...state.byUser, [userId]: merged, [GUEST_ID]: [] },
          };
        }),
    }),
    // Kalit `:v2` — eski mock id'lar bilan saqlangan savat real API'da
    // topilmaydi, shuning uchun u tashlab yuboriladi.
    { name: "soff:cart:v2" },
  ),
);

export function useCart(userId: string): CartItem[] {
  return useCartStore((state) => state.byUser[userId] ?? EMPTY);
}
