import { NextResponse } from "next/server";
import { delay, getProduct } from "@/lib/mock-db";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/products/[id]">,
) {
  const { id } = await ctx.params;
  await delay();

  const product = getProduct(id);
  if (!product) {
    return NextResponse.json({ message: "Tovar topilmadi" }, { status: 404 });
  }

  return NextResponse.json(product);
}
