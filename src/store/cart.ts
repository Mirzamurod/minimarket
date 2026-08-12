"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types";

const EMPTY: CartItem[] = [];

export const GUEST_ID = "guest";

type CartState = {
  byUser: Record<string, CartItem[]>;
  add: (userId: string, productId: string, quantity?: number) => void;
  setQuantity: (userId: string, productId: string, quantity: number) => void;
  remove: (userId: string, productId: string) => void;
  clear: (userId: string) => void;
  /** Login paytida mehmon savatini user savatiga qo'shish */
  mergeGuestInto: (userId: string) => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      byUser: {},

      add: (userId, productId, quantity = 1) =>
        set((state) => {
          const current = state.byUser[userId] ?? EMPTY;
          const existing = current.find((item) => item.productId === productId);
          const next = existing
            ? current.map((item) =>
                item.productId === productId
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              )
            : [...current, { productId, quantity }];
          return { byUser: { ...state.byUser, [userId]: next } };
        }),

      setQuantity: (userId, productId, quantity) =>
        set((state) => {
          const current = state.byUser[userId] ?? EMPTY;
          const next =
            quantity <= 0
              ? current.filter((item) => item.productId !== productId)
              : current.map((item) =>
                  item.productId === productId ? { ...item, quantity } : item,
                );
          return { byUser: { ...state.byUser, [userId]: next } };
        }),

      remove: (userId, productId) =>
        set((state) => ({
          byUser: {
            ...state.byUser,
            [userId]: (state.byUser[userId] ?? EMPTY).filter(
              (item) => item.productId !== productId,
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
            const existing = merged.find((m) => m.productId === item.productId);
            if (existing) existing.quantity += item.quantity;
            else merged.push({ ...item });
          }

          return {
            byUser: { ...state.byUser, [userId]: merged, [GUEST_ID]: [] },
          };
        }),
    }),
    { name: "minimarket:cart" },
  ),
);

export function useCart(userId: string): CartItem[] {
  return useCartStore((state) => state.byUser[userId] ?? EMPTY);
}
