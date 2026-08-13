import { NextResponse } from "next/server";
import { getProduct } from "@/lib/soff-api";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/products/[slug]">,
) {
  const { slug } = await ctx.params;
  const product = await getProduct(slug);

  if (!product) {
    return NextResponse.json({ message: "Mahsulot topilmadi" }, { status: 404 });
  }

  return NextResponse.json(product);
}
