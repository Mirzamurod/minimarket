import type { Locale, Localized } from "@/types";

/** 14990000 → "14 990 000 so'm" */
export function formatPrice(value: number, locale: Locale = "uz"): string {
  const num = new Intl.NumberFormat("ru-RU").format(value);
  return `${num} ${locale === "ru" ? "сум" : "so'm"}`;
}

/** Faqat raqam, valyutasiz */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("ru-RU").format(value);
}

/** "+998901234567" → "+998 90 123 45 67" */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length !== 12) return phone;
  return `+${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10)}`;
}

/** ISO sana → "6 avgust 2026" */
export function formatDate(iso: string, locale: Locale = "uz"): string {
  const date = new Date(iso);
  if (locale === "ru") {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  }
  const months = [
    "yanvar", "fevral", "mart", "aprel", "may", "iyun",
    "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

/** Ikki tilli matndan joriy tilnikini olish */
export function t(value: Localized, locale: Locale): string {
  return value[locale] ?? value.uz;
}

/** Chegirma foizi: 20 → "−20%" */
export function discountPercent(price: number, oldPrice: number): number {
  return Math.round((1 - price / oldPrice) * 100);
}
