import { findExactTermJd, getMonthBranchAt } from '../calendar/solar-terms';

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;
const MONTH_TERMS = [315, 345, 15, 45, 75, 105, 135, 165, 195, 225, 255, 285];

/** Partition one traditional birth-hour range into half-open ranges with stable pillars. */
export function splitBirthInterval(start: Date, end: Date, offsetMinutes: number, dayBoundary: 'zi23' | 'midnight'): Date[] {
  const cuts = new Set([+start, +end]);
  const add = (time: number) => { if (time > +start && time < +end) cuts.add(time); };
  const offset = offsetMinutes * MINUTE_MS;
  const firstCivilDay = Math.floor((+start + offset) / DAY_MS) * DAY_MS;
  for (let day = firstCivilDay; day < +end + offset; day += DAY_MS) {
    for (let hour = 1; hour < 24; hour += 2) add(day + hour * 60 * MINUTE_MS - offset);
    if (dayBoundary === 'midnight') add(day - offset);
  }
  const branch = getMonthBranchAt(start);
  const nextTarget = MONTH_TERMS[(branch + 11) % 12]!;
  const targets = nextTarget === 315 ? [315] : [nextTarget, 315];
  const year = start.getUTCFullYear();
  for (const target of targets) for (let y = year; y <= end.getUTCFullYear(); y++) {
    const time = +new Date((findExactTermJd(y, target) - 2440587.5) * DAY_MS);
    if (time < +start - 4 || time > +end + 4) continue;
    if (target === 315) add(time);
    // The year uses the rounded root. The month uses the longitude at the
    // instant, so it can turn a few milliseconds earlier or later.
    for (let point = time - 4; point <= time + 4; point++) {
      if (getMonthBranchAt(new Date(point - 1)) !== getMonthBranchAt(new Date(point))) add(point);
    }
  }
  return [...cuts].sort((a, b) => a - b).map(time => new Date(time));
}
