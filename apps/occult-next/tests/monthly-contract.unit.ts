import { expect, it } from 'vitest';
import { makeChart } from '../src/lib/adapters/chart';
import { analyzeAnnualAxes } from '@/lib/ziwei/analysis/modules/annual-axes';
import { analyzeMonthlyFlow, type AnalyzeMonthlyFlowOptions } from '@/lib/ziwei/analysis/modules/monthly-flow/production';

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
