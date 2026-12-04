import { planPayment, type Currency } from "@/lib/booking/pricing";
import type { BookingEmailData } from "@/lib/booking/emails";

/** A clearly fake retreat, used only by the booking preview. Real listings are untouched. */
export const DEMO_RETREAT = {
  slug: "test-retreat",
  name: "TEST RETREAT: Sunrise Yoga in Madeira",
  location: "Madeira, Portugal",
  dates: "13 to 20 February 2027",
  start: new Date("2027-02-13T12:00:00Z"),
  duration: "7 nights",
  currency: "EUR" as Currency,
  pricePerPersonMinor: 249000,
  leaderName: "Test Leader",
  leaderContact: "test-leader@example.invalid",
  balanceSchedule: "Remaining balance due 8 weeks before the retreat, paid directly to your Retreat Leader.",
};

export function demoEmailData(opts: { guests: number; booked: Date; fullPaymentOnly?: boolean; firstName?: string; free?: boolean; guestEmail?: string }): BookingEmailData {
  const plan = planPayment({ totalMinor: opts.free ? 0 : DEMO_RETREAT.pricePerPersonMinor * opts.guests, start: DEMO_RETREAT.start, booked: opts.booked, fullPaymentOnly: opts.fullPaymentOnly });
  return {
    reference: "LPR-TEST-0001", firstName: opts.firstName || "Alex", retreat: DEMO_RETREAT.name, location: DEMO_RETREAT.location, dates: DEMO_RETREAT.dates,
    duration: DEMO_RETREAT.duration, guests: opts.guests, leaderName: DEMO_RETREAT.leaderName, leaderContact: DEMO_RETREAT.leaderContact, currency: DEMO_RETREAT.currency,
    plan, balanceSchedule: DEMO_RETREAT.balanceSchedule, termsUrl: "/terms/guests", helpUrl: "/contact", guestName: "Alex Example", guestEmail: opts.guestEmail || "alex@example.invalid",
  };
}
