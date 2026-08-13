import type { Locale } from "@/types";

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

/**
 * Fayl hajmi. API bu maydonni ikki xil qaytaradi: katalogda tayyor matn
 * ("7.3 MB"), qidiruvda esa bayt soni (26060). Ikkalasini bir ko'rinishga
 * keltiramiz.
 */
export function formatFileSize(value: string | number): string {
  const bytes = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(bytes)) return String(value);

  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size < 10 && unit > 0 ? size.toFixed(1) : Math.round(size)} ${units[unit]}`;
}

/** ".pptx" → "PPTX" */
export function formatFileType(value: string | null): string {
  return (value ?? "").replace(/^\./, "").toUpperCase();
}

/** 12400 → "12,4 ming" (ko'rishlar soni qisqartirilgan ko'rinishda) */
export function formatCompact(value: number): string {
  if (value < 1000) return String(value);
  return `${(value / 1000).toFixed(value < 10_000 ? 1 : 0).replace(".", ",")} ming`;
}

/** Chegirma foizi: 20 → "−20%" */
export function discountPercent(price: number, oldPrice: number): number {
  return Math.round((1 - price / oldPrice) * 100);
}
