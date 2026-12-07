// Payment schedule for a booking (Gordana, 7 Dec): 40 / 40 / 20, Light Path's 15% of the total comes out of payment 1 only.
// All thresholds are settings (env), so the team can change them without code.
export type SchedulePayment = { seq: number; amountCents: number; dueAt: Date };
export type ScheduleKind = "three" | "two" | "full";
export type ScheduleSettings = { threeMinMonths: number; fullMaxDays: number; gapMode: "full" | "two"; minGapDays: number; finalMonthsBeforeStart: number; firstPct: number; secondPct: number };

const num = (v: string | undefined, d: number) => { const n = Number(v); return Number.isFinite(n) && v !== undefined && v !== "" ? n : d; };
export function scheduleSettings(env: Record<string, string | undefined> = process.env): ScheduleSettings {
  return {
    threeMinMonths: num(env.SCHEDULE_THREE_MIN_MONTHS, 4),       // Gordana: at least 4 months out gets the 3-payment plan
    fullMaxDays: num(env.SCHEDULE_FULL_MAX_DAYS, 42),            // Gordana: 6 weeks or less, pay 100% at booking
    gapMode: env.SCHEDULE_GAP_MODE === "two" ? "two" : "full",   // between 6 weeks and 4 months: her note is silent. Default: pay 100% at booking (to confirm)
    minGapDays: num(env.SCHEDULE_MIN_GAP_DAYS, 14),            // payments 2 and 3 closer than this are merged into one
    finalMonthsBeforeStart: num(env.SCHEDULE_FINAL_MONTHS_BEFORE_START, 2), // last payment due 2 months before start
    firstPct: num(env.SCHEDULE_FIRST_PCT, 40),
    secondPct: num(env.SCHEDULE_SECOND_PCT, 40),
  };
}
const DAY = 86400_000;
function addMonths(d: Date, m: number): Date { const r = new Date(d.getTime()); r.setUTCMonth(r.getUTCMonth() + m); return r; }

/** Returns the instalments. Payment 1 is always due at booking. Amounts are in minor units and always add up to the total. */
export function buildSchedule(totalCents: number, bookedAt: Date, startsAt: Date, s: ScheduleSettings = scheduleSettings()): { kind: ScheduleKind; payments: SchedulePayment[] } {
  const leadDays = (startsAt.getTime() - bookedAt.getTime()) / DAY;
  const p1 = Math.round((totalCents * s.firstPct) / 100);
  const p2 = Math.round((totalCents * s.secondPct) / 100);
  const finalDue = addMonths(startsAt, -s.finalMonthsBeforeStart);
  const secondDue = addMonths(bookedAt, 2);
  const full = { kind: "full" as const, payments: [{ seq: 1, amountCents: totalCents, dueAt: bookedAt }] };
  if (leadDays <= s.fullMaxDays) return full;
  if (startsAt.getTime() >= addMonths(bookedAt, s.threeMinMonths).getTime()) {
    // Second payment two months after booking; if it would land within 14 days of the last payment date, merge them into one 60% payment.
    if ((finalDue.getTime() - secondDue.getTime()) / DAY < s.minGapDays) return { kind: "two", payments: [{ seq: 1, amountCents: p1, dueAt: bookedAt }, { seq: 2, amountCents: totalCents - p1, dueAt: finalDue }] };
    return { kind: "three", payments: [{ seq: 1, amountCents: p1, dueAt: bookedAt }, { seq: 2, amountCents: p2, dueAt: secondDue }, { seq: 3, amountCents: totalCents - p1 - p2, dueAt: finalDue }] };
  }
  // Gap: more than 6 weeks but less than 4 months out.
  if (s.gapMode === "two" && finalDue.getTime() > bookedAt.getTime() + 7 * DAY) return { kind: "two", payments: [{ seq: 1, amountCents: p1, dueAt: bookedAt }, { seq: 2, amountCents: totalCents - p1, dueAt: finalDue }] };
  return full;
}
