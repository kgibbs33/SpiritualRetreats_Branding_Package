// Payment schedule for a booking (Gordana, 7 Dec): 40 / 40 / 20, Light Path's 15% of the total comes out of payment 1 only.
// All thresholds are settings (env), so the team can change them without code.
export type SchedulePayment = { seq: number; amountCents: number; dueAt: Date };
export type ScheduleKind = "three" | "two" | "full";
export type ScheduleSettings = { threeMinDays: number; twoMinDays: number; gapDays: number; finalDaysBeforeStart: number; firstPct: number; secondPct: number };

const num = (v: string | undefined, d: number) => { const n = Number(v); return Number.isFinite(n) && v !== undefined && v !== "" ? n : d; };
export function scheduleSettings(env: Record<string, string | undefined> = process.env): ScheduleSettings {
  return {
    threeMinDays: num(env.SCHEDULE_THREE_MIN_DAYS, 135),
    twoMinDays: num(env.SCHEDULE_TWO_MIN_DAYS, 75),
    gapDays: num(env.SCHEDULE_GAP_DAYS, 14),
    finalDaysBeforeStart: num(env.SCHEDULE_FINAL_DAYS_BEFORE_START, 60),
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
  const finalDue = new Date(startsAt.getTime() - s.finalDaysBeforeStart * DAY);
  const secondDue = addMonths(bookedAt, 2);
  const threeOk = leadDays >= s.threeMinDays && (finalDue.getTime() - secondDue.getTime()) / DAY >= s.gapDays;
  if (threeOk) return { kind: "three", payments: [{ seq: 1, amountCents: p1, dueAt: bookedAt }, { seq: 2, amountCents: p2, dueAt: secondDue }, { seq: 3, amountCents: totalCents - p1 - p2, dueAt: finalDue }] };
  if (leadDays >= s.twoMinDays) return { kind: "two", payments: [{ seq: 1, amountCents: p1, dueAt: bookedAt }, { seq: 2, amountCents: totalCents - p1, dueAt: finalDue }] };
  return { kind: "full", payments: [{ seq: 1, amountCents: totalCents, dueAt: bookedAt }] };
}
