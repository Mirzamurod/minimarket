import { defineRouting } from "next-intl/routing";

/**
 * Til URL segmentida: `/uz/...` va `/ru/...`.
 *
 * `localePrefix: "always"` — default til ham prefiks bilan ko'rinadi, shunda
 * har bir sahifaning yagona kanonik manzili bo'ladi (SEO uchun muhim) va
 * `/` ga kirilganda proxy `/uz` ga yo'naltiradi.
 */
export const routing = defineRouting({
  locales: ["uz", "ru"],
  defaultLocale: "uz",
  localePrefix: "always",
  // Tanlangan til cookie'da eslab qolinadi — keyingi kirishda o'sha til ochiladi
  localeCookie: {
    name: "MINIMARKET_LOCALE",
    maxAge: 60 * 60 * 24 * 365,
  },
});

export type AppLocale = (typeof routing.locales)[number];
