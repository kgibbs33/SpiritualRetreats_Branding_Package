/* eslint-disable @typescript-eslint/no-explicit-any */
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getClientIp } from "@/lib/rate-limit";
import { bookingSplit, descriptorSuffix } from "@/lib/stripe/test-rest";
import { getLiveKey, livePost } from "@/lib/stripe/rest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

/**
 * LIVE deposit checkout. Direct charge on the retreat leader's connected account.
 * The guest pays 40% of the per-person price now; Light Path keeps 15% of the TOTAL as the application fee.
 * OFF unless BOOKING_CHECKOUT_LIVE_ENABLED=true AND STRIPE_LIVE_SECRET_KEY is a live key AND the retreat has an
 * enabled row in retreat_payout_accounts. Price, currency, account and policy all come from the server, never the browser.
 */
export async function POST(request: Request) {
  if (process.env.BOOKING_CHECKOUT_LIVE_ENABLED !== "true") return reply({ error: "disabled" }, 404);
  try { getLiveKey(); } catch { return reply({ error: "no_live_key" }, 503); }
  const body = await request.json().catch(() => null);
  if (!body || body.website) return reply({ error: "invalid" }, 400);
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!/^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$/.test(email)) return reply({ error: "invalid_email" }, 400);
  if (body.acceptPolicy !== true) return reply({ error: "policy_not_accepted" }, 400);
  const slug = String(body.retreatSlug ?? "");
  if (!/^[a-z0-9-]{1,200}$/.test(slug)) return reply({ error: "invalid_retreat" }, 400);

  const db = createAdminClient();
  const { data: retreat } = await db.from("retreats").select("id,title,price_from,price_currency,status").eq("slug", slug).eq("status", "published").maybeSingle();
  if (!retreat || !(Number(retreat.price_from) > 0)) return reply({ error: "retreat_not_bookable" }, 404);
  const { data: payout } = await db.from("retreat_payout_accounts").select("*").eq("retreat_id", retreat.id).eq("enabled", true).maybeSingle();
  if (!payout) return reply({ error: "payments_not_enabled_for_retreat" }, 409);

  let departure: { id: string; start_date: string; price_override: number | null } | null = null;
  if (body.departureId) {
    const { data } = await db.from("retreat_departures").select("id,start_date,price_override").eq("id", String(body.departureId)).eq("retreat_id", retreat.id).maybeSingle();
    if (!data) return reply({ error: "invalid_departure" }, 400);
    departure = data as any;
  }
  const currency = String(retreat.price_currency ?? "EUR").toLowerCase();
  const total = Math.round(Number(departure?.price_override ?? retreat.price_from) * 100);
  const split = bookingSplit(total);
  const daysBefore = Math.max(1, Number(process.env.BALANCE_DUE_DAYS_BEFORE_START ?? "30") || 30);
  const due = departure ? new Date(new Date(departure.start_date).getTime() - daysBefore * 86400_000) : null;
  if (!due || due.getTime() < Date.now()) return reply({ error: "balance_due_date_unavailable" }, 409);

  const origin = new URL(request.url).origin;
  const acceptedAt = new Date().toISOString();
  const policyHash = createHash("sha256").update(payout.policy_text).digest("hex");
  let session: Record<string, any>;
  try {
    session = await livePost("/v1/checkout/sessions", {
      mode: "payment",
      customer_email: email,
      success_url: `${origin}/thank-you?booking=1`,
      cancel_url: `${origin}/retreat/${slug}`,
      line_items: [{ quantity: 1, price_data: { currency, unit_amount: split.depositCents, product_data: { name: `${retreat.title} deposit (40%)` } } }],
      payment_intent_data: {
        application_fee_amount: split.feeCents,
        description: retreat.title,
        statement_descriptor_suffix: descriptorSuffix(retreat.title),
        metadata: { retreat: retreat.title, total_price_cents: String(total), deposit_cents: String(split.depositCents), policy_version: payout.policy_version, policy_sha256: policyHash, policy_accepted_at: acceptedAt },
      },
      metadata: { retreat: retreat.title, policy_version: payout.policy_version, policy_accepted_at: acceptedAt },
    }, { account: payout.connected_account });
  } catch (e) { return reply({ error: "stripe_failed", detail: (e as Error).message }, 502); }

  const { error } = await db.from("live_bookings").insert({
    retreat_id: retreat.id, departure_id: departure?.id ?? null, guest_email: email, connected_account: payout.connected_account, currency,
    total_cents: total, deposit_cents: split.depositCents, fee_cents: split.feeCents, balance_cents: split.balanceCents,
    due_at: due.toISOString(), deposit_session_id: session.id, policy_version: payout.policy_version, policy_accepted_at: acceptedAt,
  });
  await db.from("checkout_policy_acceptance").insert({
    checkout_session_id: session.id, retreat: retreat.title, policy_version: payout.policy_version, policy_sha256: policyHash, accepted_at: acceptedAt,
    email_hash: createHash("sha256").update("e:" + email).digest("hex"), ip_hash: createHash("sha256").update("i:" + getClientIp(request)).digest("hex"), livemode: true,
  });
  return reply({ url: session.url, booking_saved: !error });
}
