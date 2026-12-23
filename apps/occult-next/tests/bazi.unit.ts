import { describe, expect, it } from 'vitest';
import { calculateProfile, currentLuckIndex, profileInstant, type BaziProfile } from '../src/lib/features/bazi/calculation';
import { hasDraftChanges } from '../src/lib/features/bazi/memory';
import { han } from '../src/lib/features/bazi/presentation';

const fixture: BaziProfile = { year: 2024, month: 2, day: 4, birthHour: 'Thân', gender: 'M', timezone: 7 };

describe('Bát Tự input and presentation boundary', () => {
  it('matches the existing 2024 Lập Xuân regression fixture', () => {
    const { chart } = calculateProfile(fixture);
    expect(profileInstant(fixture).toISOString()).toBe('2024-02-04T09:00:00.000Z');
    expect([chart.year, chart.month, chart.day, chart.hour]).toEqual([
      { stem: 'Giáp', branch: 'Thìn' }, { stem: 'Bính', branch: 'Dần' },
      { stem: 'Mậu', branch: 'Tuất' }, { stem: 'Canh', branch: 'Thân' },
    ]);
    expect(chart.voids).toEqual(['Thìn', 'Tị']);
    expect(chart.derived.conception.pillar).toEqual({ stem: 'Đinh', branch: 'Tị' });
    expect(chart.derived.lifePalace.pillar).toEqual({ stem: 'Tân', branch: 'Mùi' });
  });
  it('preserves the pre-Lập Xuân regression fixture at the representative Mùi hour', () => {
    const { chart } = calculateProfile({ ...fixture, birthHour: 'Mùi' });
    expect([chart.year, chart.month, chart.day, chart.hour]).toEqual([
      { stem: 'Quý', branch: 'Mão' }, { stem: 'Ất', branch: 'Sửu' },
      { stem: 'Mậu', branch: 'Tuất' }, { stem: 'Kỷ', branch: 'Mùi' },
    ]);
    expect(chart.isYangGender).toBe(false);
  });
  it('uses explicit timezone offsets and rejects impossible dates', () => {
    expect(profileInstant({ ...fixture, timezone: 8 }).toISOString()).toBe('2024-02-04T08:00:00.000Z');
    expect(() => profileInstant({ ...fixture, year: 2023, month: 2, day: 29 })).toThrow();
    expect(profileInstant({ ...fixture, month: 2, day: 29 }).toISOString()).toBe('2024-02-29T09:00:00.000Z');
  });
  it('keeps a draft separate and does not mark a pre-cycle period active', () => {
    const { chart } = calculateProfile(fixture);
    expect(hasDraftChanges({ ...fixture, timezone: 8 }, fixture)).toBe(true);
    expect(currentLuckIndex(chart, new Date(chart.luck.pillars[0]!.startDate.getTime() - 1))).toBeNull();
    expect(currentLuckIndex(chart, chart.luck.pillars[0]!.startDate)).toBe(0);
    expect(chart.luck.annualYears[0]?.luckPillarIndex).toBe(-1);
  });
  it('maps the standard stem and branch glyphs without fallback guesses', () => {
    expect(han('Giáp')).toBe('甲'); expect(han('Tị')).toBe('巳'); expect(han('invalid')).toBe('');
  });
});
