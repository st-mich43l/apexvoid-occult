import { calculateBaziPillars } from '@/lib/bazi/pillars';
import { getLuckPillars } from '@/lib/bazi/luck-pillars';
import { splitBirthInterval } from '@/lib/bazi/birth-time';
import { gregorianLuckIntervals, type LuckInterval } from '@/lib/bazi/luck-intervals';
import { generateBaziChart, type BaziFullChart } from '@/lib/bazi/bazi-engine';
import { calculateElementStrength, type ElementStrength } from '@/lib/bazi/element-strength';
import { determineYongShen, type YongShenResult } from '@/lib/bazi/yong-shen';
import { DEFAULT_CONVENTIONS } from '@/lib/bazi/conventions';
import { DEFAULT_MANUAL_LONGITUDE } from '@/lib/bazi/provinces';
import { daysInUtcMonth } from '@/lib/bazi/form-datetime';
import { BRANCHES } from '@/lib/calendar/sexagenary';

export interface BaziProfile { year: number; month: number; day: number; birthHour: string; gender: 'M' | 'F'; timezone: number; exactTime?: string; explicitOffset?: string; longitude?: number; ziDate?: 'early' | 'late' }
export interface BaziSnapshot { profile: BaziProfile; chart: BaziFullChart; strength: ElementStrength; yongShen: YongShenResult; approximate: boolean; instant: Date; birthRange: [Date, Date] | null; alternatives: { start: Date; end: Date; pillars: string; age: string }[]; candidate: LuckInterval[] }
export const defaultProfile = (): BaziProfile => ({ year: 1991, month: 9, day: 21, birthHour: 'Dậu', gender: 'F', timezone: 7 });

export function offsetMinutes(profile: BaziProfile): number {
  if (!profile.explicitOffset) {
    if (profile.timezone !== 7 && profile.timezone !== 8) throw new Error('Múi giờ không hợp lệ.');
    return profile.timezone * 60;
  }
  const match = /^([+-])(\d{2}):([0-5]\d)(?::([0-5]\d))?$/.exec(profile.explicitOffset);
  if (!match) throw new Error('Múi giờ không hợp lệ.');
  const minutes = Number(match[2]) * 60 + Number(match[3]) + Number(match[4] ?? 0) / 60;
  if (minutes > 840) throw new Error('Múi giờ không hợp lệ.');
  return match[1] === '-' ? -minutes : minutes;
}

export function profileInstant(profile: BaziProfile, maxYear = new Date().getUTCFullYear() + 1): Date {
  const { year, month, day, birthHour, gender, exactTime, longitude } = profile;
  const branchIndex = BRANCHES.indexOf(birthHour);
  if (!Number.isInteger(year) || year < 1900 || year > maxYear || !Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(day) || day < 1 || day > daysInUtcMonth(year, month) || (gender !== 'M' && gender !== 'F') || (longitude != null && (!Number.isFinite(longitude) || Math.abs(longitude) > 180))) throw new Error('Thông tin sinh không hợp lệ.');
  const time = exactTime === undefined ? null : /^([01]\d|2[0-3]):([0-5]\d)$/.exec(exactTime);
  if (exactTime === undefined ? branchIndex < 0 : !time) throw new Error('Giờ sinh không hợp lệ.');
  const hour = time ? Number(time[1]) : branchIndex === 0 && profile.ziDate === 'late' ? 24 : branchIndex * 2;
  return new Date(Date.UTC(year, month - 1, day, hour, time ? Number(time[2]) : 0) - Math.round(offsetMinutes(profile) * 60_000));
}

export function calculateProfile(profile: BaziProfile): BaziSnapshot {
  const validated = { ...profile };
  const instant = profileInstant(validated);
  const offset = offsetMinutes(validated);
  const longitude = validated.longitude ?? DEFAULT_MANUAL_LONGITUDE;
  const chart = generateBaziChart(instant, longitude, offset, validated.gender, DEFAULT_CONVENTIONS);
  const strength = calculateElementStrength(chart, DEFAULT_CONVENTIONS);
  const yongShen = determineYongShen(strength, chart.month.branch, DEFAULT_CONVENTIONS);
  const approximate = validated.exactTime === undefined;
  const birthRange: [Date, Date] | null = approximate
    ? [new Date(+instant - 3_600_000), new Date(+instant + 3_600_000)]
    : null;
  const alternatives: BaziSnapshot['alternatives'] = [];
  if (birthRange) {
    const cuts = splitBirthInterval(...birthRange, offset, DEFAULT_CONVENTIONS.dayBoundary);
    for (let index = 0; index < cuts.length - 1; index++) {
      const start = cuts[index]!;
      const end = cuts[index + 1]!;
      const result = calculateBaziPillars(start, longitude, offset, validated.gender);
      const periods = [start, new Date(+end - 1)].map(point => {
        return getLuckPillars(point, result.month, result.isYangGender, result.day.stem);
      });
      const age = periods.map(luck => `${luck.startAgeYear} năm ${luck.startAgeMonth} tháng ${luck.startAgeDay} ngày`);
      alternatives.push({
        start, end, pillars: [result.year, result.month, result.day, result.hour].map(p => `${p.stem} ${p.branch}`).join(' · '),
        age: age[0] === age[1] ? age[0]! : age.join(' ↔ '),
      });
    }
  }
  return { profile: validated, chart, strength, yongShen, approximate, instant, birthRange, alternatives,
    candidate: approximate ? [] : gregorianLuckIntervals(instant, offset, chart.luck.pillars),
  };
}

export function currentLuckIndex(chart: BaziFullChart, now: Date): number | null {
  const index = chart.luck.pillars.findIndex((pillar, i, all) => now >= pillar.startDate && (!all[i + 1] || now < all[i + 1]!.startDate));
  return index < 0 ? null : index;
}
