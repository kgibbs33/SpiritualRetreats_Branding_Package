/* eslint-disable @typescript-eslint/no-explicit-any */
// Minimal Stripe REST helper for LIVE payments. Accepts ONLY a live key (rk_live_/sk_live_) from STRIPE_LIVE_SECRET_KEY.
// The test helper in test-rest.ts is separate and still refuses anything that is not a test key.
import { STRIPE_API_VERSION, toForm } from "@/lib/stripe/test-rest";

/** "live" unless BOOKING_PAYMENTS_MODE=test (set on preview only, to rehearse the real code with a test key). */
export function paymentsMode(): "live" | "test" { return process.env.BOOKING_PAYMENTS_MODE === "test" ? "test" : "live"; }

export function getLiveKey(): string {
  const test = paymentsMode() === "test";
  const k = (test ? process.env.STRIPE_TEST_SECRET_KEY : process.env.STRIPE_LIVE_SECRET_KEY) ?? "";
  if (!new RegExp(`^(sk|rk)_${test ? "test" : "live"}_`).test(k)) throw new Error("stripe_key_missing_or_wrong_mode");
  return k;
}

async function call(method: "GET" | "POST", path: string, body: Record<string, unknown> | null, opts: { account?: string; idempotencyKey?: string }) {
  const headers: Record<string, string> = { Authorization: `Bearer ${getLiveKey()}`, "Stripe-Version": STRIPE_API_VERSION };
  if (method === "POST") headers["Content-Type"] = "application/x-www-form-urlencoded";
  if (opts.account) headers["Stripe-Account"] = opts.account;
  if (opts.idempotencyKey) headers["Idempotency-Key"] = opts.idempotencyKey;
  const res = await fetch(`https://api.stripe.com${path}`, { method, headers, body: body ? toForm(body).join("&") : undefined });
  const json = await res.json();
  if (!res.ok) throw new Error(`stripe_${res.status}:${json?.error?.code ?? json?.error?.type ?? "error"}`);
  return json as Record<string, any>;
}
export const liveGet = (path: string, opts: { account?: string } = {}) => call("GET", path, null, opts);
export const livePost = (path: string, body: Record<string, unknown>, opts: { account?: string; idempotencyKey?: string } = {}) => call("POST", path, body, opts);
