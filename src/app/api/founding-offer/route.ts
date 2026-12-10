import { NextResponse } from "next/server";
import { getFoundingStatus } from "@/lib/founding-offer";

export const runtime = "nodejs";
export const revalidate = 60;

export async function GET() {
  const s = getFoundingStatus();
  return NextResponse.json({ open: s.open }, { headers: { "Cache-Control": "public, max-age=60" } });
}
