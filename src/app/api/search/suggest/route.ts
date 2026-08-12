import { NextResponse, type NextRequest } from "next/server";
import { delay, suggest } from "@/lib/mock-db";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";

  // Qidiruv taklifi tez bo'lishi kerak — kechikish qolganlariga qaraganda kichik
  await delay(140);

  return NextResponse.json(suggest(q));
}
