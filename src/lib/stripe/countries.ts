// Countries where a business can open a Stripe account, from https://stripe.com/global (checked 7 Dec 2026).
// "limited" = Stripe lists them as preview or extended network, so treat as "needs a check".
const COVERED = "AU AT BE BR BG CA HR CY CZ DK EE FI FR DE GI GR HK HU IE IT JP LV LI LT LU MY MT MX NL NZ NO PL PT RO SG SK SI ES SE CH TH AE GB US".split(" ");
const LIMITED = "IN ID NG GH KE CI ZA".split(" ");
export type StripeCoverage = "covered" | "limited" | "not_covered";
export function stripeCoverage(iso2: string): StripeCoverage {
  const c = iso2.toUpperCase();
  return COVERED.includes(c) ? "covered" : LIMITED.includes(c) ? "limited" : "not_covered";
}
export const STRIPE_STATUS_VALUES = ["has_account", "will_set_up", "need_help", "no_stripe"] as const;
export type StripeStatus = (typeof STRIPE_STATUS_VALUES)[number];
