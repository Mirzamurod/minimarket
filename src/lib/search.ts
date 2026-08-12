/**
 * Qidiruv uchun matn normalizatsiyasi.
 *
 * O'zbek lotin alifbosida bir xil so'z turlicha yoziladi: "o'" / "oʻ" / "o‘" / "o`",
 * shuningdek "sh"/"ş". Foydalanuvchi apostrofsiz yozsa ham topilishi kerak —
 * shuning uchun apostroflarni butunlay olib tashlaymiz.
 */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[’‘'`ʻʼ´]/g, "")
    .replace(/\s+/g, " ");
}

/** `needle` `haystack` ichida uchraydimi (normalizatsiyadan keyin) */
export function matches(haystack: string, needle: string): boolean {
  return normalize(haystack).includes(normalize(needle));
}

/** Bir nechta maydondan kamida bittasi mos kelsa — true */
export function matchesAny(fields: string[], needle: string): boolean {
  const q = normalize(needle);
  if (!q) return true;
  return fields.some((f) => normalize(f).includes(q));
}
