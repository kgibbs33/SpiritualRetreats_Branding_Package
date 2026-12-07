/* eslint-disable @typescript-eslint/no-explicit-any */
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getClientIp } from "@/lib/rate-limit";
import { bookingSplit, descriptorSuffix, getTestKey, stripePost } from "@/lib/stripe/test-rest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

/**
 * TEST-MODE checkout for the dummy retreat. Direct charge on the connected account, 15% application fee.
 * Off unless STRIPE_TEST_CHECKOUT_ENABLED=true. Refuses any key that is not sk_test_/rk_test_.
 * The guest must accept the retreat's cancellation policy first; acceptance is stored with a timestamp
 * and copied into the payment metadata.
 */
export async function POST(request: Request) {
  if (process.env.STRIPE_TEST_CHECKOUT_ENABLED !== "true") return reply({ error: "disabled" }, 404);
  try {
    getTestKey();
  } catch {
    return reply({ error: "no_test_key" }, 503);
  }
  const account = process.env.STRIPE_TEST_CONNECTED_ACCOUNT_ID ?? "";
  if (!/^acct_[A-Za-z0-9]+$/.test(account)) return reply({ error: "no_connected_account" }, 503);

  const body = await request.json().catch(() => null);
  if (!body || body.website) return reply({ error: "invalid" }, 400);
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!/^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$/.test(email)) return reply({ error: "invalid_email" }, 400);
  if (body.acceptPolicy !== true) return reply({ error: "policy_not_accepted" }, 400);

  // Dummy retreat only. Amount and name come from the server, never from the browser.
  const retreatName = "Demo Retreat";
  const policyVersion = "demo-policy-v1";
  const policyText = "Demo cancellation policy: this is a test. No real booking exists and no real money moves.";
  const total = 100000; // EUR 1,000.00 test retreat price per person
  const { depositCents: amount, feeCents: fee } = bookingSplit(total); // charge 40% deposit, keep 15% of the total

  const origin = new URL(request.url).origin;
  const acceptedAt = new Date().toISOString();
  const policyHash = createHash("sha256").update(policyText).digest("hex");

  const session = await stripePost(
    "/v1/checkout/sessions",
    {
      mode: "payment",
      customer_email: email,
      success_url: `${origin}/booking-preview/confirmation?paid=1`,
      cancel_url: `${origin}/booking-preview`,
      line_items: [{ quantity: 1, price_data: { currency: "eur", unit_amount: amount, product_data: { name: `${retreatName} deposit (40%)` } } }],
      payment_intent_data: {
        application_fee_amount: fee,
        description: `${retreatName} (TEST)`,
        statement_descriptor_suffix: descriptorSuffix(retreatName),
        metadata: { retreat: retreatName, total_price_cents: String(total), deposit_cents: String(amount), policy_version: policyVersion, policy_sha256: policyHash, policy_accepted_at: acceptedAt },
      },
      metadata: { retreat: retreatName, policy_version: policyVersion, policy_accepted_at: acceptedAt },
    },
    { account },
  ).catch((e: Error) => ({ error: e.message }));
  if ((session as any).error) return reply({ error: "stripe_failed", detail: (session as any).error }, 502);

  // Record acceptance (hashes only for IP). Failure to record must not hide the session, but is reported.
  let recorded = true;
  try {
    const admin = createAdminClient();
    const { error } = await admin.from("checkout_policy_acceptance").insert({
      checkout_session_id: (session as any).id,
      retreat: retreatName,
      policy_version: policyVersion,
      policy_sha256: policyHash,
      accepted_at: acceptedAt,
      email_hash: createHash("sha256").update("e:" + email).digest("hex"),
      ip_hash: createHash("sha256").update("i:" + getClientIp(request)).digest("hex"),
      livemode: false,
    });
    if (error) recorded = false;
  } catch {
    recorded = false;
  }
  // Remember the booking so the balance can be requested later (test table, no real bookings).
  let bookingSaved = true;
  try {
    const dueDays = Math.max(0, Number(process.env.STRIPE_TEST_BALANCE_DUE_DAYS ?? "30") || 30);
    const split = bookingSplit(total);
    const { error } = await createAdminClient().from("test_balance_bookings").insert({
      retreat: retreatName,
      guest_email: email,
      connected_account: account,
      total_cents: total,
      deposit_cents: split.depositCents,
      fee_cents: split.feeCents,
      balance_cents: split.balanceCents,
      due_at: new Date(Date.now() + dueDays * 86400_000).toISOString(),
      deposit_session_id: (session as any).id,
    });
    if (error) bookingSaved = false;
  } catch {
    bookingSaved = false;
  }
  return reply({ url: (session as any).url, fee_cents: fee, acceptance_recorded: recorded, booking_saved: bookingSaved });
}
