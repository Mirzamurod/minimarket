"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { normalize } from "@/lib/search";

const EMPTY: string[] = [];

/** Dropdown'da ko'rsatiladigan oxirgi qidiruvlar soni */
export const HISTORY_LIMIT = 5;

type SearchHistoryState = {
  byUser: Record<string, string[]>;
  push: (userId: string, query: string) => void;
  remove: (userId: string, query: string) => void;
  clear: (userId: string) => void;
};

export const useSearchHistoryStore = create<SearchHistoryState>()(
  persist(
    (set) => ({
      byUser: {},

      push: (userId, query) =>
        set((state) => {
          const value = query.trim();
          if (!value) return state;

          // Takrorlansa — o'chirib, eng yuqoriga qo'yiladi
          const current = state.byUser[userId] ?? EMPTY;
          const next = [
            value,
            ...current.filter((item) => normalize(item) !== normalize(value)),
          ].slice(0, HISTORY_LIMIT);

          return { byUser: { ...state.byUser, [userId]: next } };
        }),

      remove: (userId, query) =>
        set((state) => ({
          byUser: {
            ...state.byUser,
            [userId]: (state.byUser[userId] ?? EMPTY).filter(
              (item) => item !== query,
            ),
          },
        })),

      clear: (userId) =>
        set((state) => ({ byUser: { ...state.byUser, [userId]: [] } })),
    }),
    { name: "minimarket:search-history" },
  ),
);

export function useSearchHistory(userId: string): string[] {
  return useSearchHistoryStore((state) => state.byUser[userId] ?? EMPTY);
}
