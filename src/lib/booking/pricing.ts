/**
 * Booking payment rules from Gordana's Terms v1.0 (RL 5.11 to 5.16, G 10 to 16) and the checklist of 30 Nov 2026.
 * Pure functions, no Stripe, no database. Amounts are in minor units (cents/pence).
 */
export type Currency = "EUR" | "GBP" | "USD";
export const CANCELLATION_FEE_MINOR = 3000; // 30.00 in the same currency (suggested answer, to be confirmed by Gordana)
export const COMMISSION_RATE = 0.15;
const DAY = 86400000;

export type PaymentPlan = {
  mode: "retainer" | "full";
  reasonKey: "standard" | "late_booking" | "low_price" | "leader_full_only";
  totalMinor: number;
  payTodayMinor: number;
  balanceMinor: number;
  cancellationWindow: boolean;
  windowClosesAt: Date | null;
  commissionMinor: number;
};

/** Two months back from the start date (Gordana, 7 Dec 2026). Name kept for existing callers. */
export function isWithinSixWeeks(start: Date, booked: Date): boolean {
  const lim = new Date(booked.getTime()); lim.setUTCMonth(lim.getUTCMonth() + 2);
  return start.getTime() <= lim.getTime();
}

export function planPayment(opts: { totalMinor: number; start: Date; booked: Date; fullPaymentOnly?: boolean }): PaymentPlan {
  const { totalMinor, start, booked } = opts;
  let reasonKey: PaymentPlan["reasonKey"] = "standard";
  if (opts.fullPaymentOnly) reasonKey = "leader_full_only";
  else if (isWithinSixWeeks(start, booked)) reasonKey = "late_booking";
  else if (totalMinor <= 30000) reasonKey = "low_price";
  const full = reasonKey !== "standard";
  const payTodayMinor = full ? totalMinor : Math.round(totalMinor * 0.4);
  const late = isWithinSixWeeks(start, booked);
  // 72-hour window only for bookings made more than six weeks before the start. Closes 72h after booking or 24h before start, whichever is first.
  let windowClosesAt: Date | null = null;
  if (!late) windowClosesAt = new Date(Math.min(booked.getTime() + 72 * 3600000, start.getTime() - DAY));
  return {
    mode: full ? "full" : "retainer",
    reasonKey,
    totalMinor,
    payTodayMinor,
    balanceMinor: totalMinor - payTodayMinor,
    cancellationWindow: !late,
    windowClosesAt,
    commissionMinor: Math.round(totalMinor * COMMISSION_RATE),
  };
}

/** Refund inside the 72-hour window: paid less 30 less the ACTUAL Stripe fee. Commission returned to the leader: our fee less 30. */
export function windowRefund(opts: { paidMinor: number; stripeFeeMinor: number; commissionMinor: number }) {
  const guestRefundMinor = Math.max(0, opts.paidMinor - CANCELLATION_FEE_MINOR - opts.stripeFeeMinor);
  const commissionBackMinor = Math.max(0, opts.commissionMinor - CANCELLATION_FEE_MINOR);
  return { guestRefundMinor, commissionBackMinor };
}

export function money(minor: number, currency: Currency): string {
  const sym = { EUR: "€", GBP: "£", USD: "US$" }[currency];
  return `${sym}${(minor / 100).toLocaleString("en-GB", { minimumFractionDigits: minor % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

export function fmtDateTime(d: Date): string {
  return d.toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";
}
