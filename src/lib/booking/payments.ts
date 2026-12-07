/* eslint-disable @typescript-eslint/no-explicit-any */
import { livePost } from "@/lib/stripe/rest";

/** Creates a fresh 24h Stripe Checkout link for one instalment on the leader's connected account. NO application fee here:
 *  Light Path's 15% is taken once, on payment 1. */
export async function createInstalmentSession(opts: { origin: string; paymentId: string; bookingId: string; seq: number; amountCents: number; currency: string; email: string; title: string; account: string; of: number }) {
  return livePost("/v1/checkout/sessions", {
    mode: "payment",
    customer_email: opts.email,
    success_url: `${opts.origin}/thank-you?payment=${opts.seq}`,
    cancel_url: `${opts.origin}`,
    line_items: [{ quantity: 1, price_data: { currency: opts.currency, unit_amount: opts.amountCents, product_data: { name: `${opts.title} payment ${opts.seq} of ${opts.of}` } } }],
    payment_intent_data: { description: `${opts.title} payment ${opts.seq}`, metadata: { kind: "instalment", booking_id: opts.bookingId, payment_id: opts.paymentId, seq: String(opts.seq) } },
    metadata: { kind: "instalment", booking_id: opts.bookingId, payment_id: opts.paymentId, seq: String(opts.seq) },
  }, { account: opts.account }) as Promise<Record<string, any>>;
}
