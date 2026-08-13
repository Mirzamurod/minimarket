/**
 * Tavsif matni API'dan HTML ko'rinishida keladi (`<p>`, `<ul>`, `<br>` va h.k.),
 * shuning uchun uni `dangerouslySetInnerHTML` bilan chizishga to'g'ri keladi.
 *
 * Manba ishonchli bo'lsa ham, kontentni sotuvchilar o'zlari yuklaydi — ya'ni bu
 * foydalanuvchi kiritgan matn. Shu sabab chizishdan oldin xavfli bo'laklar
 * olib tashlanadi: skript va stil bloklari, `on*` hodisa atributlari,
 * `javascript:` havolalari va `<iframe>` kabi joylashtirilgan obyektlar.
 *
 * Bu to'liq sanitizer emas (buning uchun DOMPurify kerak bo'lardi), lekin
 * server tomonda ishlaydigan va tashqi bog'liqliksiz yetarli himoya.
 */
export function sanitizeHtml(html: string): string {
  return html
    .replace(/<\s*(script|style|iframe|object|embed|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed|form|link|meta)[^>]*\/?>/gi, "")
    // on-hodisalar: onclick="..." / onerror='...' / onload=...
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(?:href|src)\s*=\s*(?:"|')?\s*javascript:[^"'>]*(?:"|')?/gi, "");
}

/** HTML teglarini olib tashlab, faqat matn qoldirish — `<meta description>` uchun */
export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}
