/* eslint-disable @typescript-eslint/no-explicit-any */
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLiveKey, liveGet, livePost } from "@/lib/stripe/rest";
import { getBrandedConfirmationFromOrNull, resolveMailProvider, sendTransactionalEmail } from "@/lib/mail/send-email";
import { CONTACT_EMAIL } from "@/lib/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const money = (c: number, cur: string) => new Intl.NumberFormat("en-IE", { style: "currency", currency: cur.toUpperCase() }).format(c / 100);
const MAX_PER_RUN = 50;

function authorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET ?? "";
  if (secret.length < 16) return false;
  const given = request.headers.get("authorization") ?? "";
  const want = `Bearer ${secret}`;
  return given.length === want.length && timingSafeEqual(Buffer.from(given), Buffer.from(want));
}

/**
 * Daily job. For guests whose 40% deposit is PAID, about REMIND_DAYS_BEFORE_DUE (default 3) days before the balance is due:
 * create a balance Checkout link on the leader's connected account (NO application fee, the 15% was taken on the deposit)
 * and email the guest. Without a working sender it records "dry_run" and never pretends to send. Marks paid balances.
 * OFF unless BALANCE_REMINDERS_ENABLED=true; needs CRON_SECRET (Vercel sends it as a Bearer token) and a live key.
 */
export async function GET(request: Request) {
  if (process.env.BALANCE_REMINDERS_ENABLED !== "true") return reply({ error: "disabled" }, 404);
  if (!authorised(request)) return reply({ error: "unauthorised" }, 401);
  try { getLiveKey(); } catch { return reply({ error: "no_live_key" }, 503); }
  const days = Math.max(1, Number(process.env.REMIND_DAYS_BEFORE_DUE ?? "3") || 3);
  const db = createAdminClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://lightpathretreats.com";
  const horizon = new Date(Date.now() + days * 86400_000).toISOString();
  const { data: rows, error } = await db.from("live_bookings").select("*, retreats(title)").eq("balance_status", "open").lte("due_at", horizon).order("due_at").limit(MAX_PER_RUN);
  if (error) return reply({ error: "db" }, 503);
  const out: any[] = [];
  for (const b of rows ?? []) {
    try {
      const title = (b as any).retreats?.title ?? "your retreat";
      if (b.deposit_status !== "paid") {
        const d = await liveGet(`/v1/checkout/sessions/${b.deposit_session_id}`, { account: b.connected_account });
        if (d.payment_status !== "paid") { out.push({ id: b.id, result: "deposit_not_paid" }); continue; }
        await db.from("live_bookings").update({ deposit_status: "paid" }).eq("id", b.id);
      }
      if (b.balance_session_id) {
        const s = await liveGet(`/v1/checkout/sessions/${b.balance_session_id}`, { account: b.connected_account });
        if (s.payment_status === "paid") { await db.from("live_bookings").update({ balance_status: "paid" }).eq("id", b.id); out.push({ id: b.id, result: "paid" }); continue; }
        if (b.reminder_status === "sent") { out.push({ id: b.id, result: "reminder_already_sent" }); continue; }
      }
      let url = b.balance_url as string | null;
      let sid = b.balance_session_id as string | null;
      if (!sid) {
        const s = await livePost("/v1/checkout/sessions", {
          mode: "payment", customer_email: b.guest_email,
          success_url: `${origin}/thank-you?balance=1`, cancel_url: `${origin}`,
          line_items: [{ quantity: 1, price_data: { currency: b.currency, unit_amount: b.balance_cents, product_data: { name: `${title} balance (60%)` } } }],
          payment_intent_data: { description: `${title} balance`, metadata: { kind: "balance", booking_id: b.id } },
          metadata: { kind: "balance", booking_id: b.id },
        }, { account: b.connected_account, idempotencyKey: `live-balance-${b.id}` });
        url = s.url; sid = s.id;
      }
      let status: "sent" | "dry_run" | "failed" = "dry_run";
      const from = getBrandedConfirmationFromOrNull();
      if (resolveMailProvider() !== "none" && from) {
        try {
          const text = `Your balance of ${money(b.balance_cents, b.currency)} for ${title} is now due.\n\nPay it here: ${url}\n\nIf the link has expired, reply to this email and we will send a new one.\n\nQuestions? ${CONTACT_EMAIL}`;
          await sendTransactionalEmail({ to: b.guest_email, from, replyTo: CONTACT_EMAIL, subject: `Your balance for ${title} is now due`, text, html: `<p>${text.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>")}</p>` });
          status = "sent";
        } catch { status = "failed"; }
      }
      await db.from("live_bookings").update({ balance_session_id: sid, balance_url: url, reminder_status: status, reminder_at: new Date().toISOString() }).eq("id", b.id);
      out.push({ id: b.id, result: status });
    } catch (e) { out.push({ id: b.id, result: "error", detail: (e as Error).message }); }
  }
  return reply({ checked: rows?.length ?? 0, results: out });
}
