import { NextResponse, type NextRequest } from "next/server";
import { delay, queryProducts } from "@/lib/mock-db";
import type { SortOption } from "@/types";

const SORTS: SortOption[] = [
  "relevance",
  "price-asc",
  "price-desc",
  "rating",
  "new",
];

function num(value: string | null): number | undefined {
  if (value === null || value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const sort = params.get("sort") as SortOption | null;

  await delay();

  const result = queryProducts({
    q: params.get("q") ?? undefined,
    category: params.get("category") ?? undefined,
    brand: params.getAll("brand"),
    minPrice: num(params.get("minPrice")),
    maxPrice: num(params.get("maxPrice")),
    rating: num(params.get("rating")),
    sort: sort && SORTS.includes(sort) ? sort : "relevance",
    page: num(params.get("page")) ?? 1,
    limit: Math.min(num(params.get("limit")) ?? 12, 48),
  });

  return NextResponse.json(result);
}
