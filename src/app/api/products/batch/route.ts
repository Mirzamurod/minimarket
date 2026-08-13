import { NextResponse, type NextRequest } from "next/server";
import { getProductsBySlugs } from "@/lib/soff-api";

/**
 * Bir nechta tovarni slug'lari bo'yicha olish.
 *
 * Savat va sevimlilar `localStorage`da faqat slug saqlaydi. Soff API'da
 * "bir nechta id bo'yicha" endpoint yo'q, shuning uchun bu yerda har biri
 * uchun `documents/{slug}/` ga parallel so'rov ketadi va natija bitta
 * javobda qaytadi — brauzer tomondan N ta so'rov o'rniga bitta.
 */
export async function GET(request: NextRequest) {
  const slugs = (request.nextUrl.searchParams.get("slugs") ?? "")
    .split(",")
    .map((slug) => slug.trim())
    .filter(Boolean);

  if (slugs.length === 0) return NextResponse.json([]);

  return NextResponse.json(await getProductsBySlugs(slugs));
}
