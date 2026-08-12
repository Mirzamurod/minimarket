"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order, OrderItem } from "@/types";

const EMPTY: Order[] = [];

/**
 * Checkout'da yaratilgan buyurtmalar.
 *
 * Baza yo'q, shuning uchun yangi buyurtmalar client'da saqlanadi va profilda
 * serverdagi mock buyurtmalar bilan birlashtirib ko'rsatiladi.
 */

type OrdersState = {
  byUser: Record<string, Order[]>;
  create: (userId: string, items: OrderItem[]) => Order;
};

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      byUser: {},

      create: (userId, items) => {
        const order: Order = {
          // Mock buyurtmalar 1040 dan boshlanadi — yangilari ular bilan
          // to'qnashmasligi uchun vaqt belgisidan olinadi.
          id: String(2000 + (Date.now() % 100000)),
          userId,
          createdAt: new Date().toISOString(),
          status: "shipping",
          items,
          total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        };

        set((state) => ({
          byUser: {
            ...state.byUser,
            [userId]: [order, ...(state.byUser[userId] ?? EMPTY)],
          },
        }));

        return order;
      },
    }),
    { name: "minimarket:orders" },
  ),
);

export function useLocalOrders(userId: string): Order[] {
  return useOrdersStore((state) => state.byUser[userId] ?? EMPTY);
}
