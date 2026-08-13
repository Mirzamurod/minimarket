import { NextResponse, type NextRequest } from "next/server";
import { suggest } from "@/lib/soff-api";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  return NextResponse.json(await suggest(q));
}
