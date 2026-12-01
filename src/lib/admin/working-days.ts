/** Monday to Friday, judged on the UK calendar. No public-holiday table (Gordana, 1 Dec 2026). */
const DAY_MS = 24 * 60 * 60 * 1000;

function isUkWorkingDay(d: Date): boolean {
  const wd = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "Europe/London" }).format(d);
  return wd !== "Sat" && wd !== "Sun";
}

export function addWorkingDays(start: Date, days: number): Date {
  let d = new Date(start.getTime());
  let left = days;
  while (left > 0) {
    d = new Date(d.getTime() + DAY_MS);
    if (isUkWorkingDay(d)) left -= 1;
  }
  return d;
}
