import { NextResponse, type NextRequest } from "next/server";
import { queryProducts } from "@/lib/soff-api";

function num(value: string | null): number | undefined {
  if (value === null || value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const result = await queryProducts({
    q: params.get("q") ?? undefined,
    category: params.get("category") ?? undefined,
    minPrice: num(params.get("minPrice")),
    maxPrice: num(params.get("maxPrice")),
    minPages: num(params.get("minPages")),
    maxPages: num(params.get("maxPages")),
    fileType: params.get("fileType") ?? undefined,
    page: num(params.get("page")) ?? 1,
    limit: Math.min(num(params.get("limit")) ?? 12, 100),
  });

  return NextResponse.json(result);
}
