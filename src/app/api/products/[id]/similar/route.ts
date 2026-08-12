import { NextResponse } from "next/server";
import { delay, getProduct, getSimilarProducts } from "@/lib/mock-db";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/products/[id]/similar">,
) {
  const { id } = await ctx.params;
  await delay();

  if (!getProduct(id)) {
    return NextResponse.json({ message: "Tovar topilmadi" }, { status: 404 });
  }

  return NextResponse.json(getSimilarProducts(id));
}
