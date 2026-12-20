import { describe, expect, it } from 'vitest';
import reference from '../../../scripts/avb-1/reference.json';
import { BRANCHES, STEMS, type Pillar } from '../calendar/sexagenary';
import { findExactTermJd } from '../calendar/solar-terms';
import { civilClockDate, getTrueSolarTime } from '../calendar/timezone';
import { splitBirthInterval } from './birth-time';
import { addCivilMonths, annualLuckInterval, gregorianLuckIntervals, luckIntervalIndex } from './luck-intervals';
import { getLuckPillars } from './luck-pillars';
import { calculateBaziPillars } from './pillars';

const DAY_MS = 86_400_000;
function han(pillar: Pillar) {
  return '甲乙丙丁戊己庚辛壬癸'[STEMS.indexOf(pillar.stem)]! + '子丑寅卯辰巳午未申酉戌亥'[BRANCHES.indexOf(pillar.branch)]!;
}

describe('AVB-1 independently sourced requalification', () => {
  it('matches four pillars for the diagnostic, term boundaries, historical offsets and sexagenary coverage', () => {
    const cases = [...reference.matrix, ...reference.boundaries, ...reference.historical, ...reference.cycle];
    expect(new Set(cases.flatMap(item => item.pillars.map(pillar => pillar[0]))).size).toBe(10);
    expect(new Set(cases.flatMap(item => item.pillars.map(pillar => pillar[1]))).size).toBe(12);
    for (const item of cases) {
      const birth = new Date(item.utc);
      const result = calculateBaziPillars(birth, 105, item.offsetMinutes, item.gender as 'M' | 'F');
      expect(civilClockDate(birth, item.offsetMinutes).toISOString().slice(0, 19)).toBe(item.civil);
      expect([result.year, result.month, result.day, result.hour].map(han), item.civil).toEqual(item.pillars);
    }
  });

  it('matches every published HKO month term within two minutes', () => {
    for (const item of reference.terms) {
      const computed = (findExactTermJd(2024, item.longitude) - 2440587.5) * DAY_MS;
      expect(Math.abs(computed - Date.parse(item.utc)), item.utc).toBeLessThan(120_000);
    }
  });

  it('keeps local mean and apparent time distinct in both longitude correction directions', () => {
    for (const item of reference.solar) {
      const birth = new Date(item.utc);
      const mean = getTrueSolarTime(birth, item.longitude);
      const apparent = getTrueSolarTime(birth, item.longitude, { useEquationOfTime: true });
      expect((+mean - +civilClockDate(birth, 420)) / 60_000).toBe((item.longitude - 105) * 4);
      expect(Math.abs((+apparent - +mean) / 60_000 - item.eotMinutes)).toBeLessThan(0.5);
    }
  });

  it('matches luck direction and first pillar, with at most one whole-day onset difference', () => {
    let exact = 0;
    for (const item of reference.matrix) {
      const birth = new Date(item.utc);
      const natal = calculateBaziPillars(birth, 105, item.offsetMinutes, item.gender as 'M' | 'F');
      const legacy = getLuckPillars(birth, natal.month, natal.isYangGender, natal.day.stem);
      const periods = gregorianLuckIntervals(birth, item.offsetMinutes, legacy.luckPillars);
      expect(natal.isYangGender ? 'forward' : 'reverse', item.civil).toBe(item.direction);
      expect(han(periods[0]!.pillar)).toBe(item.firstPillar);
      const difference = +periods[0]!.startDate - Date.parse(item.onset);
      expect(Math.abs(difference)).toBeLessThanOrEqual(DAY_MS);
      if (!difference) exact++;
    }
    expect(exact).toBe(43);
  });

  it('preserves the diagnostic legacy onset and bounds exact Gregorian periods', () => {
    const birth = new Date('1991-09-21T11:00:00Z');
    const natal = calculateBaziPillars(birth, 105, 420, 'F');
    const legacy = getLuckPillars(birth, natal.month, natal.isYangGender, natal.day.stem);
    expect([legacy.startAgeYear, legacy.startAgeMonth, legacy.startAgeDay]).toEqual([5, 9, 10]);
    expect(legacy.startDate.toISOString()).toBe('1997-06-01T12:18:19.177Z');
    const periods = gregorianLuckIntervals(birth, 420, legacy.luckPillars);
    expect(periods[0]!.startDate.toISOString()).toBe('1997-07-01T11:00:00.000Z');
    expect(luckIntervalIndex(periods, new Date(+periods[0]!.startDate - 1))).toBeNull();
    expect(luckIntervalIndex(periods, periods[0]!.startDate)).toBe(0);
    expect(luckIntervalIndex(periods, periods[0]!.endDate)).toBe(1);
    expect(luckIntervalIndex(periods, periods.at(-1)!.endDate)).toBeNull();
    expect(annualLuckInterval(1997, periods).beforeFirst).toBe(true);
    expect(annualLuckInterval(2007, periods).overlaps.map(item => item.index)).toEqual([0, 1]);
    expect(annualLuckInterval(2097, periods).beyondLast).toBe(true);
  });

  it('clamps Gregorian months using civil dates and anchors from the original leap day', () => {
    const leap = new Date('2024-02-28T20:00:00Z');
    expect(addCivilMonths(leap, 120, 420).toISOString()).toBe('2034-02-27T20:00:00.000Z');
    expect(addCivilMonths(leap, 240, 420).toISOString()).toBe('2044-02-28T20:00:00.000Z');
    const monthEnd = new Date('2024-01-30T20:00:00Z');
    expect(addCivilMonths(monthEnd, 1, 420).toISOString()).toBe('2024-02-28T20:00:00.000Z');
  });

  it('partitions an uncertain hour across Lập Xuân and an optional midnight boundary', () => {
    const spring = splitBirthInterval(new Date('2024-02-04T08:00Z'), new Date('2024-02-04T10:00Z'), 420, 'zi23');
    expect(spring.length).toBeGreaterThanOrEqual(3);
    expect(Math.abs(+spring[1]! - Date.parse('2024-02-04T08:27Z'))).toBeLessThan(120_000);
    const zi: [Date, Date, number] = [new Date('2024-02-29T16:00Z'), new Date('2024-02-29T18:00Z'), 420];
    expect(splitBirthInterval(...zi, 'zi23')).toHaveLength(2);
    expect(splitBirthInterval(...zi, 'midnight')).toEqual([zi[0], new Date('2024-02-29T17:00Z'), zi[1]]);
  });
});
