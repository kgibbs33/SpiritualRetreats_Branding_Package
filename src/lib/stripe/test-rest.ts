/* eslint-disable @typescript-eslint/no-explicit-any */
// Minimal Stripe REST helper for TEST MODE ONLY. No SDK dependency.
// Refuses to run unless the secret key is a test key, so a live key can never be used by mistake.

export const STRIPE_API_VERSION = "2026-11-18.endive";
export const PLATFORM_FEE_PCT = 15;

export function getTestKey(): string {
  const k = process.env.STRIPE_TEST_SECRET_KEY ?? "";
  if (!/^(sk|rk)_test_/.test(k)) throw new Error("stripe_test_key_missing_or_not_test");
  return k;
}

export function toForm(obj: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object" && !Array.isArray(v)) out.push(...toForm(v as Record<string, unknown>, key));
    else if (Array.isArray(v)) v.forEach((x, i) => out.push(...(typeof x === "object" ? toForm(x as Record<string, unknown>, `${key}[${i}]`) : [`${encodeURIComponent(`${key}[${i}]`)}=${encodeURIComponent(String(x))}`])));
    else out.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return out;
}

export async function stripePost(path: string, body: Record<string, unknown>, opts: { account?: string; idempotencyKey?: string } = {}) {
  const key = getTestKey();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/x-www-form-urlencoded",
    "Stripe-Version": STRIPE_API_VERSION,
  };
  if (opts.account) headers["Stripe-Account"] = opts.account;
  if (opts.idempotencyKey) headers["Idempotency-Key"] = opts.idempotencyKey;
  const res = await fetch(`https://api.stripe.com${path}`, { method: "POST", headers, body: toForm(body).join("&") });
  const json = await res.json();
  if (!res.ok) throw new Error(`stripe_${res.status}:${json?.error?.code ?? json?.error?.type ?? "error"}`);
  return json as Record<string, any>;
}

export const DEPOSIT_PCT = 40;

/**
 * Money split for one guest booking, in minor units, server side only.
 * Light Path keeps 15% of the TOTAL price per person, taken from the deposit charge (Gordana, 7 Dec).
 * Example: total 1000.00, deposit 400.00, fee 150.00 (37.5% of the deposit), retreat nets 250.00 before card fees.
 * The balance is collected separately with NO second commission.
 */
export function bookingSplit(totalCents: number) {
  const depositCents = Math.round((totalCents * DEPOSIT_PCT) / 100);
  const feeCents = Math.round((totalCents * PLATFORM_FEE_PCT) / 100);
  if (feeCents > depositCents) throw new Error("fee_exceeds_deposit");
  return { totalCents, depositCents, feeCents, retreatNetCents: depositCents - feeCents, balanceCents: totalCents - depositCents, balanceFeeCents: 0 };
}

/** Card statements allow 22 characters in total. The static prefix lives on the connected account. */
export function descriptorSuffix(retreatName: string, prefixLen = 9): string {
  const max = 22 - prefixLen - 2; // "PREFIX* " style separator
  return retreatName.replace(/[^A-Za-z0-9 ]/g, "").trim().toUpperCase().slice(0, Math.max(1, max)).trim() || "RETREAT";
}

export async function stripeGet(path: string, opts: { account?: string } = {}) {
  const key = getTestKey();
  const headers: Record<string, string> = { Authorization: `Bearer ${key}`, "Stripe-Version": STRIPE_API_VERSION };
  if (opts.account) headers["Stripe-Account"] = opts.account;
  const res = await fetch(`https://api.stripe.com${path}`, { headers });
  const json = await res.json();
  if (!res.ok) throw new Error(`stripe_${res.status}:${json?.error?.code ?? json?.error?.type ?? "error"}`);
  return json as Record<string, any>;
}
