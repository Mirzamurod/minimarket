"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order, OrderItem } from "@/types";

const EMPTY: Order[] = [];

/**
 * Checkout'da yaratilgan buyurtmalar.
 *
 * Soff API'da buyurtma yaratish `POST` orqali va avtorizatsiya talab qiladi,
 * loyiha esa faqat GET bilan ishlaydi — shuning uchun buyurtmalar client'da
 * saqlanadi va profilda shu yerdan o'qiladi.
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
    { name: "soff:orders:v2" },
  ),
);

export function useLocalOrders(userId: string): Order[] {
  return useOrdersStore((state) => state.byUser[userId] ?? EMPTY);
}
