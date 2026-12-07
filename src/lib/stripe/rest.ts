/* eslint-disable @typescript-eslint/no-explicit-any */
// Minimal Stripe REST helper for LIVE payments. Accepts ONLY a live key (rk_live_/sk_live_) from STRIPE_LIVE_SECRET_KEY.
// The test helper in test-rest.ts is separate and still refuses anything that is not a test key.
import { STRIPE_API_VERSION, toForm } from "@/lib/stripe/test-rest";

export function getLiveKey(): string {
  const k = process.env.STRIPE_LIVE_SECRET_KEY ?? "";
  if (!/^(sk|rk)_live_/.test(k)) throw new Error("stripe_live_key_missing_or_not_live");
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
