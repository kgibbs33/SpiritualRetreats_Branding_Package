/* eslint-disable @typescript-eslint/no-explicit-any */
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLiveKey, liveGet, paymentsMode } from "@/lib/stripe/rest";
import { getBrandedConfirmationFromOrNull, resolveMailProvider, sendTransactionalEmail } from "@/lib/mail/send-email";
import { CONTACT_EMAIL } from "@/lib/constants";
import { sendTeamSubmissionNotification } from "@/lib/mail/team-notification";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const money = (c: number, cur: string) => new Intl.NumberFormat("en-IE", { style: "currency", currency: cur.toUpperCase() }).format(c / 100);
const MAX_PER_RUN = 100;
const DAY = 86400_000;

function authorised(request: Request): boolean {
  const secret = process.env.CRON_SECRET ?? "";
  if (secret.length < 16) return false;
  const given = request.headers.get("authorization") ?? "";
  const want = `Bearer ${secret}`;
  return given.length === want.length && timingSafeEqual(Buffer.from(given), Buffer.from(want));
}

/**
 * Daily job for instalments 2 and 3 (payment 1 is paid at booking). For each unpaid instalment of a booking whose payment 1 is PAID:
 * reminder emails 7 days before, 3 days before and on the due date, each with a link that makes a fresh Checkout session
 * (/api/pay/<id>, never expires). No application fee: Light Path's 15% was taken on payment 1.
 * No working email sender: records "dry_run", does not count it as sent, never pretends. Marks paid instalments by asking Stripe.
 * OFF unless BALANCE_REMINDERS_ENABLED=true; needs CRON_SECRET (Vercel sends it as a Bearer token) and a key matching BOOKING_PAYMENTS_MODE.
 */
export async function GET(request: Request) {
  if (process.env.BALANCE_REMINDERS_ENABLED !== "true") return reply({ error: "disabled" }, 404);
  if (!authorised(request)) return reply({ error: "unauthorised" }, 401);
  try { getLiveKey(); } catch { return reply({ error: "no_key" }, 503); }
  const db = createAdminClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  const live = paymentsMode() === "live";
  const now = Date.now();
  const { data: rows, error } = await db.from("booking_payments").select("*, live_bookings!inner(*, retreats(title))").eq("status", "pending").gt("seq", 1)
    .lte("due_at", new Date(now + 7 * DAY).toISOString()).eq("live_bookings.livemode", live).order("due_at").limit(MAX_PER_RUN);
  if (error) return reply({ error: "db" }, 503);
  const out: any[] = [];
  const markPaidIfDone = async (bookingId: string) => {
    const { data } = await db.from("booking_payments").select("status").eq("booking_id", bookingId);
    if ((data ?? []).every((x: any) => x.status === "paid")) await db.from("live_bookings").update({ balance_status: "paid" }).eq("id", bookingId);
  };
  for (const p of rows ?? []) {
    const b = (p as any).live_bookings;
    try {
      const title = b.retreats?.title ?? "your retreat";
      // Payment 1 must be paid, otherwise this booking never really started.
      const { data: first } = await db.from("booking_payments").select("*").eq("booking_id", b.id).eq("seq", 1).maybeSingle();
      if (first && first.status !== "paid") {
        const d = first.session_id ? await liveGet(`/v1/checkout/sessions/${first.session_id}`, { account: b.connected_account }) : null;
        if (d?.payment_status === "paid") { await db.from("booking_payments").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", first.id); await db.from("live_bookings").update({ deposit_status: "paid" }).eq("id", b.id); }
        else { out.push({ id: p.id, result: "first_payment_not_paid" }); continue; }
      }
      if (p.session_id) {
        const s = await liveGet(`/v1/checkout/sessions/${p.session_id}`, { account: b.connected_account });
        if (s.payment_status === "paid") { await db.from("booking_payments").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", p.id); await markPaidIfDone(b.id); out.push({ id: p.id, result: "paid" }); continue; }
      }
      const days = (new Date(p.due_at).getTime() - now) / DAY;
      // Stages: 1 = 7 days before, 2 = 3 days before, 3 = due day, 4 = 3 days late (guest warned, team told so the leader can decide).
      const stage = days <= -3 ? 4 : days <= 0 ? 3 : days <= 3 ? 2 : 1;
      if (p.reminders_sent >= stage) { out.push({ id: p.id, result: "nothing_due_yet" }); continue; }
      let status: "sent" | "dry_run" | "failed" = "dry_run";
      const from = getBrandedConfirmationFromOrNull();
      if (resolveMailProvider() !== "none" && from) {
        try {
          const dueTxt = new Date(p.due_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
          const late = stage === 4;
          const warn = `Important: if a payment is missed, you lose your 40% Retainer.`;
          const text = `Your payment of ${money(p.amount_cents, b.currency)} for ${title} ${late ? `was due on ${dueTxt} and has not been received` : days <= 0 ? "is due now" : `is due on ${dueTxt}`}.\n\nPay it here: ${origin}/api/pay/${p.id}\n\n${warn}\n\nQuestions? Reply to this email or write to ${CONTACT_EMAIL}.`;
          await sendTransactionalEmail({ to: b.guest_email, from, replyTo: CONTACT_EMAIL, subject: late ? `Payment overdue for ${title}` : `Your payment for ${title} is ${days <= 0 ? "due now" : "coming up"}`, text, html: `<p>${text.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>")}</p>` });
          status = "sent";
          if (late) await sendTeamSubmissionNotification({ formType: "Late instalment", recordId: p.id, fields: { Retreat: title, Guest: b.guest_email, Payment: `${p.seq} of ${b.schedule_kind === "three" ? 3 : 2}`, Amount: money(p.amount_cents, b.currency), Due: dueTxt, Action: "3 days overdue. The leader decides what happens next." } });
        } catch { status = "failed"; }
      }
      await db.from("booking_payments").update({ reminder_status: status, reminder_at: new Date().toISOString(), ...(status === "sent" ? { reminders_sent: stage } : {}) }).eq("id", p.id);
      out.push({ id: p.id, result: status, stage });
    } catch (e) { out.push({ id: p.id, result: "error", detail: (e as Error).message }); }
  }
  return reply({ checked: rows?.length ?? 0, results: out });
}
