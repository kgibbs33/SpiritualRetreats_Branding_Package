import { NextResponse } from "next/server";
import { getFoundingStatus } from "@/lib/founding-offer";

export const runtime = "nodejs";
export const revalidate = 60;

export async function GET() {
  const s = await getFoundingStatus();
  return NextResponse.json({ limit: s.limit, placesLeft: s.placesLeft, open: s.open }, { headers: { "Cache-Control": "public, max-age=60" } });
}
