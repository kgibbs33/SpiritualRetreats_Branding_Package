/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLiveKey, paymentsMode } from "@/lib/stripe/rest";
import { createInstalmentSession } from "@/lib/booking/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Link in the reminder emails. Makes a fresh Checkout session for that instalment and redirects, so the email link never expires.
 *  Off unless BALANCE_REMINDERS_ENABLED=true. The id is an unguessable UUID. */
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const bad = (s: number, m: string) => NextResponse.json({ error: m }, { status: s, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  if (process.env.BALANCE_REMINDERS_ENABLED !== "true") return bad(404, "disabled");
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return bad(404, "not_found");
  try { getLiveKey(); } catch { return bad(503, "unavailable"); }
  const db = createAdminClient();
  const { data: p } = await db.from("booking_payments").select("*, live_bookings(*, retreats(title))").eq("id", id).maybeSingle();
  const b = (p as any)?.live_bookings;
  if (!p || !b || b.livemode !== (paymentsMode() === "live")) return bad(404, "not_found");
  if (p.status === "paid") return NextResponse.redirect(new URL("/thank-you?already_paid=1", request.url), 303);
  const count = await db.from("booking_payments").select("id", { count: "exact", head: true }).eq("booking_id", b.id);
  try {
    const s = await createInstalmentSession({ origin: new URL(request.url).origin, paymentId: p.id, bookingId: b.id, seq: p.seq, amountCents: p.amount_cents, currency: b.currency, email: b.guest_email, title: b.retreats?.title ?? "Retreat", account: b.connected_account, of: count.count ?? 3 });
    await db.from("booking_payments").update({ session_id: s.id }).eq("id", p.id);
    return NextResponse.redirect(s.url as string, 303);
  } catch { return bad(502, "stripe_failed"); }
}
