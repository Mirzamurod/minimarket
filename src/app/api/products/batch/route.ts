import { NextResponse, type NextRequest } from "next/server";
import { delay, getProductsByIds } from "@/lib/mock-db";

/**
 * Bir nechta tovarni id'lari bo'yicha olish.
 *
 * Savat va sevimlilar `localStorage`da faqat id'larni saqlaydi — tovar
 * ma'lumotlari shu endpoint orqali olinadi.
 * (`/api/products/batch` statik segment, shuning uchun `[id]` route'idan oldin
 * mos keladi.)
 */
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  if (ids.length === 0) return NextResponse.json([]);

  await delay(150);
  return NextResponse.json(getProductsByIds(ids));
}
