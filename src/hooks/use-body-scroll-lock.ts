"use client";

import { useEffect } from "react";

/**
 * Ochiq qoplama (overlay) turganda sahifa scroll'ini bloklaydi.
 *
 * HeroUI'ning Modal va Drawer komponentlari buni o'zi bajaradi — bu hook
 * faqat qo'lda yozilgan qoplamalar uchun (kategoriyalar menyusi, mobil qidiruv).
 */
export function useBodyScrollLock(isActive: boolean): void {
  useEffect(() => {
    if (!isActive) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [isActive]);
}
