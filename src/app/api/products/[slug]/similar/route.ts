import { NextResponse } from "next/server";
import { getSimilarProducts } from "@/lib/soff-api";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/products/[slug]/similar">,
) {
  const { slug } = await ctx.params;
  return NextResponse.json(await getSimilarProducts(slug));
}
