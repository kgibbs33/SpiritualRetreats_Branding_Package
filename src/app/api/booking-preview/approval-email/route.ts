import { NextResponse } from "next/server";
import { listingApprovedEmail } from "@/lib/mail/approval-templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Preview of the listing-approval emails E03 / E04 with fake data. Renders HTML only. Sends nothing. */
export async function GET(request: Request) {
  if (process.env.BOOKING_PREVIEW_ENABLED === "false") return new NextResponse("Not found", { status: 404 });
  const u = new URL(request.url);
  const founding = u.searchParams.get("type") !== "e03";
  const sg = u.searchParams.get("silvergold") === "1";
  const code = founding && u.searchParams.get("code") === "1" ? "FOUNDING-PREVIEW-ONLY" : undefined;
  const mail = listingApprovedEmail({ name: "Alex", retreatTitle: "TEST RETREAT: Sunrise Yoga in Madeira", membershipUrl: "#preview-link", founding, code, silverGold: sg });
  return new NextResponse(mail.html, { headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } });
}
