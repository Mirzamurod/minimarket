import { NextResponse } from "next/server";
import { delay, getCategoryTree } from "@/lib/mock-db";

export async function GET() {
  await delay(120);
  return NextResponse.json(getCategoryTree());
}
