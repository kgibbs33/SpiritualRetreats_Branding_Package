/* eslint-disable @typescript-eslint/no-explicit-any */
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { stripeGet, stripePost, getTestKey } from "@/lib/stripe/test-rest";
import { getBrandedConfirmationFromOrNull, resolveMailProvider, sendTransactionalEmail } from "@/lib/mail/send-email";
import { CONTACT_EMAIL } from "@/lib/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const REMIND_DAYS_BEFORE = 7;
const money = (c: number, cur: string) => new Intl.NumberFormat("en-IE", { style: "currency", currency: cur.toUpperCase() }).format(c / 100);

function authorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET ?? "";
  if (secret.length < 16) return false;
  const given = request.headers.get("authorization") ?? "";
  const want = `Bearer ${secret}`;
  return given.length === want.length && timingSafeEqual(Buffer.from(given), Buffer.from(want));
}

/**
 * TEST MODE. Finds test bookings whose balance falls due within 7 days, creates a Checkout link for the
 * BALANCE on the connected account (direct charge, NO application fee: the 15% was taken on the deposit),
 * and emails the guest "balance now due". With no working sender it records a dry run, it never pretends to send.
 * Also marks balances paid by asking Stripe. Off unless STRIPE_TEST_CHECKOUT_ENABLED=true and CRON_SECRET matches.
 */
export async function GET(request: Request) {
  if (process.env.STRIPE_TEST_CHECKOUT_ENABLED !== "true") return reply({ error: "disabled" }, 404);
  if (!authorised(request)) return reply({ error: "unauthorised" }, 401);
  try { getTestKey(); } catch { return reply({ error: "no_test_key" }, 503); }
  const db = createAdminClient();
  const origin = new URL(request.url).origin;
  const horizon = new Date(Date.now() + REMIND_DAYS_BEFORE * 86400_000).toISOString();
  const { data: rows, error } = await db.from("test_balance_bookings").select("*").eq("balance_status", "open").eq("livemode", false).lte("due_at", horizon).limit(50);
  if (error) return reply({ error: "db" }, 503);
  const out: any[] = [];
  for (const b of rows ?? []) {
    try {
      // 1) Already has a link? Check whether it was paid.
      if (b.balance_session_id) {
        const s = await stripeGet(`/v1/checkout/sessions/${b.balance_session_id}`, { account: b.connected_account });
        if (s.payment_status === "paid") {
          await db.from("test_balance_bookings").update({ balance_status: "paid" }).eq("id", b.id);
          out.push({ id: b.id, result: "paid" });
          continue;
        }
        if (b.reminder_status) { out.push({ id: b.id, result: "reminder_already_recorded" }); continue; }
      }
      // 2) Make the balance link. No application_fee_amount: the commission was taken once, on the deposit.
      let url = b.balance_url as string | null;
      let sid = b.balance_session_id as string | null;
      if (!sid) {
        const s = await stripePost("/v1/checkout/sessions", {
          mode: "payment",
          customer_email: b.guest_email,
          success_url: `${origin}/booking-preview/confirmation?balance_paid=1`,
          cancel_url: `${origin}/booking-preview`,
          expires_at: Math.floor(Date.now() / 1000) + 23 * 3600,
          line_items: [{ quantity: 1, price_data: { currency: b.currency, unit_amount: b.balance_cents, product_data: { name: `${b.retreat} balance (60%)` } } }],
          payment_intent_data: { description: `${b.retreat} balance (TEST)`, metadata: { retreat: b.retreat, kind: "balance", booking_id: b.id } },
          metadata: { retreat: b.retreat, kind: "balance", booking_id: b.id },
        }, { account: b.connected_account, idempotencyKey: `balance-${b.id}` });
        url = s.url as string; sid = s.id as string;
      }
      // 3) Email, or a dry run when there is no sender.
      let status: "sent" | "dry_run" | "failed" = "dry_run";
      if (resolveMailProvider() !== "none" && getBrandedConfirmationFromOrNull()) {
        try {
          const amt = money(b.balance_cents, b.currency);
          const text = `TEST EMAIL. Your balance of ${amt} for ${b.retreat} is now due.\n\nPay it here: ${url}\n\nThis link expires in 23 hours and we can send a fresh one on request. The retreat is made up and no real money moves.\n\nQuestions? ${CONTACT_EMAIL}`;
          await sendTransactionalEmail({ to: b.guest_email, from: getBrandedConfirmationFromOrNull() ?? undefined, replyTo: CONTACT_EMAIL, subject: `[TEST] Your balance for ${b.retreat} is now due`, text, html: `<p>${text.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>")}</p>` });
          status = "sent";
        } catch { status = "failed"; }
      }
      await db.from("test_balance_bookings").update({ balance_session_id: sid, balance_url: url, reminder_status: status, reminder_at: new Date().toISOString() }).eq("id", b.id);
      out.push({ id: b.id, result: status });
    } catch (e) {
      out.push({ id: b.id, result: "error", detail: (e as Error).message });
    }
  }
  return reply({ checked: rows?.length ?? 0, results: out });
}
