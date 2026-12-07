// Payment schedule for a booking (Gordana's website checklist, 7 Dec 2026).
// Standard: 40% Retainer at booking, 40% two months after booking, 20% two months before the start.
// Booked 4 months or less before the start: Retainer, then 60% two months before the start.
// Booked 2 months or less before the start, price 300 or less, or leader chose full payment only: 100% at booking.
// Light Path's 15% of the total comes out of payment 1 only. Thresholds are settings (env) so the team can change them without code.
export type SchedulePayment = { seq: number; amountCents: number; dueAt: Date };
export type ScheduleKind = "three" | "two" | "full" | "custom";
export type FullReason = "late_booking" | "low_price" | "leader_full_only" | null;
export type CustomStep = { pct: number; when: "booking" | "after_booking_months" | "before_start_months"; months?: number };
export type ScheduleSettings = { fullMaxMonths: number; twoMaxMonths: number; fullPriceMax: number; finalMonthsBeforeStart: number; secondMonthsAfterBooking: number; firstPct: number; secondPct: number };
export type ScheduleOptions = { fullPaymentOnly?: boolean; customSchedule?: CustomStep[] | null };

const num = (v: string | undefined, d: number) => { const n = Number(v); return Number.isFinite(n) && v !== undefined && v !== "" ? n : d; };
export function scheduleSettings(env: Record<string, string | undefined> = process.env): ScheduleSettings {
  return {
    fullMaxMonths: num(env.SCHEDULE_FULL_MAX_MONTHS, 2),         // booked this many months or less before start: pay in full
    twoMaxMonths: num(env.SCHEDULE_TWO_MAX_MONTHS, 4),           // booked this many months or less before start: Retainer + one later payment
    fullPriceMax: num(env.SCHEDULE_FULL_PRICE_MAX, 300),         // ticket price at or under this (same number in EUR, GBP, USD): pay in full
    finalMonthsBeforeStart: num(env.SCHEDULE_FINAL_MONTHS_BEFORE_START, 2),
    secondMonthsAfterBooking: num(env.SCHEDULE_SECOND_MONTHS_AFTER_BOOKING, 2),
    firstPct: num(env.SCHEDULE_FIRST_PCT, 40),
    secondPct: num(env.SCHEDULE_SECOND_PCT, 40),
  };
}
function addMonths(d: Date, m: number): Date { const r = new Date(d.getTime()); r.setUTCMonth(r.getUTCMonth() + m); return r; }

/** Returns the instalments. Payment 1 is always due at booking. Amounts are in minor units and always add up to the total. */
export function buildSchedule(totalCents: number, bookedAt: Date, startsAt: Date, s: ScheduleSettings = scheduleSettings(), o: ScheduleOptions = {}): { kind: ScheduleKind; fullReason: FullReason; payments: SchedulePayment[] } {
  const p1 = Math.round((totalCents * s.firstPct) / 100);
  const p2 = Math.round((totalCents * s.secondPct) / 100);
  const full = (fullReason: FullReason) => ({ kind: "full" as const, fullReason, payments: [{ seq: 1, amountCents: totalCents, dueAt: bookedAt }] });
  // Agreed in writing with the leader (admin setting): steps must add up to 100 and the first must be at booking.
  const cs = o.customSchedule;
  if (cs && cs.length >= 1 && cs.length <= 3 && cs[0].when === "booking" && cs.reduce((a, x) => a + x.pct, 0) === 100) {
    let used = 0;
    const payments = cs.map((x, i) => {
      const amountCents = i === cs.length - 1 ? totalCents - used : Math.round((totalCents * x.pct) / 100);
      used += amountCents;
      const dueAt = x.when === "booking" ? bookedAt : x.when === "after_booking_months" ? addMonths(bookedAt, x.months ?? 2) : addMonths(startsAt, -(x.months ?? 2));
      return { seq: i + 1, amountCents, dueAt };
    });
    return { kind: payments.length === 1 ? "full" : "custom", fullReason: null, payments };
  }
  if (o.fullPaymentOnly) return full("leader_full_only");
  if (startsAt.getTime() <= addMonths(bookedAt, s.fullMaxMonths).getTime()) return full("late_booking");
  if (totalCents <= s.fullPriceMax * 100) return full("low_price");
  const finalDue = addMonths(startsAt, -s.finalMonthsBeforeStart);
  if (startsAt.getTime() <= addMonths(bookedAt, s.twoMaxMonths).getTime()) {
    return { kind: "two", fullReason: null, payments: [{ seq: 1, amountCents: p1, dueAt: bookedAt }, { seq: 2, amountCents: totalCents - p1, dueAt: finalDue }] };
  }
  const secondDue = addMonths(bookedAt, s.secondMonthsAfterBooking);
  // Payments 2 and 3 less than 14 days apart (booking just over 4 months out): one 60% payment instead.
  if ((finalDue.getTime() - secondDue.getTime()) / 86400_000 < 14) return { kind: "two", fullReason: null, payments: [{ seq: 1, amountCents: p1, dueAt: bookedAt }, { seq: 2, amountCents: totalCents - p1, dueAt: finalDue }] };
  return { kind: "three", fullReason: null, payments: [{ seq: 1, amountCents: p1, dueAt: bookedAt }, { seq: 2, amountCents: p2, dueAt: secondDue }, { seq: 3, amountCents: totalCents - p1 - p2, dueAt: finalDue }] };
}
