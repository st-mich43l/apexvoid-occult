import { findExactTermJd } from '../calendar/solar-terms';
import { getAnnualPillar, type LuckPillar } from './luck-pillars';

/** @public Giao diện SvelteKit dùng hằng này. */
export const GREGORIAN_LUCK_CANDIDATE = 'gregorian-calendar-v1' as const;
const DAY_MS = 86_400_000;

export interface LuckInterval extends LuckPillar {
  endDate: Date;
}

export interface AnnualLuckInterval {
  pillar: ReturnType<typeof getAnnualPillar>;
  start: Date;
  end: Date;
  overlaps: { index: number; start: Date; end: Date }[];
  beforeFirst: boolean;
  beyondLast: boolean;
}

/** Gregorian month addition with a single clamp on the destination month. */
export function addCivilMonths(instant: Date, months: number, offsetMinutes: number): Date {
  const offset = offsetMinutes * 60_000;
  const civil = new Date(+instant + offset);
  const day = civil.getUTCDate();
  civil.setUTCDate(1);
  civil.setUTCMonth(civil.getUTCMonth() + months);
  const last = new Date(+civil);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  civil.setUTCDate(Math.min(day, last.getUTCDate()));
  return new Date(+civil - offset);
}

/** Candidate only. Reuse released traditional age and pillars, not elapsed dates. */
export function gregorianLuckIntervals(birth: Date, offsetMinutes: number, pillars: readonly LuckPillar[]): LuckInterval[] {
  const first = pillars[0];
  if (!first) return [];
  const onset = new Date(+addCivilMonths(birth, first.startAgeYear * 12 + first.startAgeMonth, offsetMinutes) + first.startAgeDay * DAY_MS);
  return pillars.map((pillar, index) => ({
    ...pillar,
    startDate: addCivilMonths(onset, index * 120, offsetMinutes),
    endDate: addCivilMonths(onset, (index + 1) * 120, offsetMinutes),
  }));
}

const springCache = new Map<number, number>();
function annualStart(year: number): Date {
  let time = springCache.get(year);
  if (time == null) {
    time = +new Date((findExactTermJd(year, 315) - 2440587.5) * DAY_MS);
    springCache.set(year, time);
  }
  return new Date(time);
}

export function annualLuckInterval(year: number, periods: readonly LuckInterval[]): AnnualLuckInterval {
  const start = annualStart(year);
  const end = annualStart(year + 1);
  const overlaps = periods.flatMap((period, index) => {
    const from = Math.max(+start, +period.startDate);
    const to = Math.min(+end, +period.endDate);
    return from < to ? [{ index, start: new Date(from), end: new Date(to) }] : [];
  });
  return {
    pillar: getAnnualPillar(year), start, end, overlaps,
    beforeFirst: !!periods[0] && start < periods[0].startDate,
    beyondLast: !!periods.at(-1) && end > periods.at(-1)!.endDate,
  };
}

export function luckIntervalIndex(periods: readonly LuckInterval[], instant: Date): number | null {
  const index = periods.findIndex(period => instant >= period.startDate && instant < period.endDate);
  return index < 0 ? null : index;
}
