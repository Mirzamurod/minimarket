import { NextResponse } from "next/server";
import { getCategoryTree } from "@/lib/soff-api";

export async function GET() {
  return NextResponse.json(await getCategoryTree());
}
