import { expect, it } from 'vitest';
import { makeChart } from '../src/lib/adapters/chart';
import { analyzeAnnualAxes } from '@/lib/ziwei/analysis/modules/annual-axes';
import { analyzeMonthlyFlow, type AnalyzeMonthlyFlowOptions } from '@/lib/ziwei/analysis/modules/monthly-flow/production';
import { monthlyScoreNotes } from '@/lib/ziwei/presentation/monthly-flow-labels';

it('accepts the released annual result in the production monthly contract', () => {
  const chart = makeChart({ solarDate: '1991-09-21', birthHour: 'Dậu', gender: 'female', timezone: '7', annualYear: '2026', flowBase: 'luu-nien' }, 'nam-phai');
  const annual = analyzeAnnualAxes(chart, { school: 'nam-phai' });
  const options: AnalyzeMonthlyFlowOptions = { school: 'nam-phai', annualAxesResult: annual };
  const result = analyzeMonthlyFlow(chart, options);
  expect(annual.versions.engineVersion).toBe('0.12.0');
  expect(result.version).toBe('0.3.0');
  expect(result.annualBaseline?.sourceEngineVersion).toBe('0.12.0');
  expect(result.monthSummaries.length).toBeGreaterThan(0);
});

it('tách thiếu dữ liệu thật khỏi quy tắc chưa duyệt', () => {
  const chart = makeChart({ solarDate: '1991-09-21', birthHour: 'Dậu', gender: 'female', timezone: '7', annualYear: '2026', flowBase: 'luu-nien' }, 'nam-phai');
  const { monthSummaries } = analyzeMonthlyFlow(chart, { school: 'nam-phai', annualAxesResult: analyzeAnnualAxes(chart, { school: 'nam-phai' }) });
  for (const month of monthSummaries) {
    const notes = monthlyScoreNotes(month.reasonCodes);
    expect(notes.gaps).toEqual([]);
    expect(notes.unscored).toContain('Ngũ hành cung tháng so với bản mệnh');
  }
  expect(monthlyScoreNotes(['monthly-transformations-partial', 'monthly-transformation-target-unresolved']))
    .toEqual({ gaps: ['Không tìm thấy sao nhận Tứ Hóa'], unscored: [] });
});
