"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";
import { useLocale } from "next-intl";
import { GUEST_ID, useCartStore } from "@/store/cart";
import type { Locale, Localized } from "@/types";

/**
 * Joriy foydalanuvchi identifikatori.
 * Kirmagan bo'lsa "guest" — savat va qidiruv tarixi mehmon uchun ham ishlaydi.
 */
export function useUserId(): string {
  const { data: session } = useSession();
  return session?.user?.id ?? GUEST_ID;
}

export function useIsAuthenticated(): boolean {
  const { status } = useSession();
  return status === "authenticated";
}

const subscribeToNothing = () => () => {};

/**
 * `persist` middleware'i localStorage'ni faqat client'da o'qiydi. Server
 * renderida store bo'sh bo'ladi — badge'lardagi sonlar hydration xatosini
 * keltirib chiqarmasligi uchun ular faqat hydration tugagach chiziladi.
 *
 * `useSyncExternalStore` serverda `false`, client'da `true` qaytaradi —
 * effekt ichida `setState` chaqirmasdan (qo'shimcha render bo'lmaydi).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

/** Ikki tilli maydondan joriy tildagisini olish */
export function useLocalized(): (value: Localized) => string {
  const locale = useLocale() as Locale;
  return (value: Localized) => value[locale] ?? value.uz;
}

/**
 * Login qilinganda mehmon savatini foydalanuvchi savatiga qo'shadi.
 * Layout darajasida bir marta chaqiriladi.
 */
export function useMergeGuestCart(): void {
  const { data: session, status } = useSession();
  const mergeGuestInto = useCartStore((state) => state.mergeGuestInto);
  const userId = session?.user?.id;

  useEffect(() => {
    if (status === "authenticated" && userId) {
      mergeGuestInto(userId);
    }
  }, [status, userId, mergeGuestInto]);
}
