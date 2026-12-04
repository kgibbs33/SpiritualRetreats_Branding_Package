import { NextResponse } from "next/server";
import { demoEmailData } from "@/lib/booking/demo";
import { guestConfirmationEmail, leaderBookingEmail } from "@/lib/booking/emails";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Preview of the booking emails with fake data. Renders HTML only. Sends nothing. */
export async function GET(request: Request) {
  const u = new URL(request.url);
  const type = u.searchParams.get("type") === "leader" ? "leader" : "guest";
  const mode = u.searchParams.get("mode") === "full" ? "full" : "retainer";
  const booked = mode === "full" ? new Date("2027-01-20T12:00:00Z") : new Date("2026-12-04T12:00:00Z");
  const guests = Math.min(4, Math.max(1, Number(u.searchParams.get("guests")) || 1));
  const free = u.searchParams.get("free") === "1";
  const firstName = (u.searchParams.get("name") || "").slice(0, 40) || undefined;
  const data = demoEmailData({ guests, booked, firstName, free });
  const mail = type === "leader" ? leaderBookingEmail(data) : guestConfirmationEmail(data);
  return new NextResponse(mail.html, { headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } });
}
