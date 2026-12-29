import { describe, expect, it } from 'vitest';
import { getEngine } from '@/lib/ziwei/chart';
import { analyzeAnnualAxes } from '@/lib/ziwei/analysis/modules/annual-axes';
import type { BirthInput, School } from '@/types/chart';
import { analyzeAnnualAxesV15 } from '@/lib/ziwei/analysis/modules/annual-axes/v0.15/analyze';
import { pointsForYear, previewForYear, readYear, type YearPoints } from '../src/lib/features/ziwei/analysis/annual-cycle';

const input: BirthInput = { solarDate: '1991-09-21', birthHour: 'Dậu', gender: 'female', timezone: '7', annualYear: '2026', flowBase: 'dai-van' };

describe('khí vận năm', () => {
  it('điểm từng năm bằng đúng mô-đun đã phát hành ở cả hai phái', () => {
    for (const school of ['nam-phai', 'trung-chau'] as School[]) for (const year of [2025, 2026, 2031]) {
      const direct = analyzeAnnualAxes(getEngine(school)!.calculate({ ...input, annualYear: String(year) }), { school });
      const points = pointsForYear(input, school, year)!;
      for (const [domain, axis] of Object.entries(direct.axes)) {
        expect(points[domain as keyof YearPoints]?.score ?? null).toBe(axis.status === 'unavailable' ? null : axis.score);
      }
    }
  });
  it('bản xem trước lấy đúng điểm V0.15 và nhãn năm mức', () => {
    const { axes } = analyzeAnnualAxesV15(getEngine('trung-chau')!.calculate({ ...input, annualYear: '2026' }), 'trung-chau');
    const points = previewForYear(input, 'trung-chau', 2026)!;
    for (const [domain, axis] of Object.entries(axes)) expect(points[domain as keyof YearPoints]?.score).toBe(axis.score);
    expect(['Rất thuận', 'Thuận', 'Bình thường', 'Cẩn trọng', 'Khó khăn']).toContain(points.health!.band);
  });
  it('không ghi thiếu dữ liệu khi chỉ là Đại Vận không có yếu tố cho mặt đó', () => {
    // Bản trước ghi "thiếu một số dữ liệu" cho bốn trong sáu mặt của lá này.
    const gaps = Object.values(pointsForYear(input, 'nam-phai', 2026)!).map(point => point!.gap);
    expect(gaps).toEqual([null, null, null, null, null, null]);
    const child = pointsForYear({ ...input, solarDate: '2024-03-05', birthHour: 'Ngọ', gender: 'male' }, 'nam-phai', 2026)!;
    expect(new Set(Object.values(child).map(point => point!.gap))).toEqual(new Set(['chưa vào Đại Vận']));
  });
  it('không chấm điểm năm trước khi sinh', () => {
    expect(previewForYear(input, 'nam-phai', 1990)).toBeNull();
    expect(pointsForYear(input, 'nam-phai', 1990)).toBeNull();
  });
  it('tóm tắt nêu đúng trục và bỏ thay đổi dưới 1 điểm', () => {
    const at = (values: number[]) => Object.fromEntries(['health', 'family', 'wealth', 'career', 'social', 'romance']
      .map((domain, i) => [domain, { score: values[i], band: '', gap: null }])) as unknown as YearPoints;
    expect(readYear(at([50, 60, 40, 51, 52, 53]), at([50, 55, 47, 51, 52, 53]))).toEqual({
      highest: 'family', lowest: 'wealth', rise: { domain: 'family', delta: 5 }, fall: { domain: 'wealth', delta: -7 },
    });
    const flat = readYear(at([50, 60, 40, 51, 52, 53]), at([50.5, 60, 40, 51, 52, 53]))!;
    expect([flat.rise, flat.fall]).toEqual([null, null]);
    expect(readYear(at([50, 60, 40, 51, 52, 53]), null)!.rise).toBeNull();
  });
});
