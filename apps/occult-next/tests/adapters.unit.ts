import { describe, expect, it } from 'vitest';
import { chartView, makeChart } from '../src/lib/adapters/chart';
import { getEngine } from '@/lib/ziwei/chart';
import { effectiveTheme, readAppearance, saveAppearance } from '../src/lib/theme/theme';
import type { BirthInput, School } from '@/types/chart';
const input: BirthInput = { solarDate:'1991-09-21', birthHour:'Dậu', gender:'female', timezone:'7', annualYear:'2026', flowBase:'luu-nien' };
describe('shared domain adapter', () => {
 for (const school of ['nam-phai','trung-chau'] as School[]) it(`preserves ${school} engine output and physical palace placement`, () => {
   const chart = makeChart(input, school);
   expect(chart).toEqual(getEngine(school)!.calculate(input));
   const views = chartView(chart);
   expect(views).toHaveLength(12);
   expect(new Set(views.map(v => `${v.column},${v.row}`)).size).toBe(12);
   expect(views.find(v => v.palace.branch === 'Tỵ')).toMatchObject({column:1,row:1});
   expect(views.find(v => v.palace.branch === 'Tý')).toMatchObject({column:3,row:4});
   expect(views.map(v=>v.palace)).toEqual(chart.palaces);
 });
 it('rejects invalid dates without creating a chart', () => expect(() => makeChart({...input,solarDate:'2026-02-30'},'nam-phai')).toThrow());
});
describe('appearance', () => {
 it('resolves system and explicit preference', () => { expect(effectiveTheme('system',true)).toBe('light'); expect(effectiveTheme('system',false)).toBe('dark'); expect(effectiveTheme('dark',true)).toBe('dark'); });
 it('handles unavailable storage', () => { expect(readAppearance({getItem(){throw Error('disabled')}})).toBe('system'); expect(() => saveAppearance({setItem(){throw Error()},removeItem(){throw Error()}},'light')).not.toThrow(); });
});

describe('presentation semantics', () => {
  it('uses existing element mapping, presentation tiers and chart brightness for each school', async () => {
    const { starView } = await import('../src/lib/adapters/chart');
    const { starTier, isAnnualStar, isBeneficStar } = await import('@/lib/ziwei/star-classification');
    for (const school of ['nam-phai', 'trung-chau'] as School[]) {
      const chart = makeChart(input, school);
      for (const palace of chart.palaces) for (const star of palace.stars ?? []) {
        const presentation = starView(star, school);
        expect(presentation.fact).toBe(star);
        expect(presentation.element).toBe(getEngine(school)!.elementForStar(star.name));
        expect(presentation.tier).toBe(starTier(star));
        expect(presentation.annual).toBe(isAnnualStar(star));
        expect(presentation.benefic).toBe(isBeneficStar(star));
        expect(presentation.brightness).toBe(star.brightness);
      }
    }
  });
  it('maps Chinese branches and keeps absent values explicit', () => {
    const views = chartView(makeChart(input, 'nam-phai'), 'nam-phai');
    expect(views.find(v => v.palace.branch === 'Tý')?.branchHan).toBe('子');
    expect(views.find(v => v.palace.branch === 'Ngọ')?.branchHan).toBe('午');
    expect(views.every(v => v.stars.length === (v.palace.stars ?? []).length)).toBe(true);
  });
  it('recovers invalid appearance preferences', () => {
    expect(readAppearance({getItem: () => 'invalid'})).toBe('system');
  });
});

describe('existing analysis and relational facts', () => {
 it('preserves physical phi-flow sources and existing availability gates', async () => {
   const { analysisAvailability } = await import('../src/lib/adapters/availability');
   const { getAnalysisStatus } = await import('@/lib/ziwei/analysis/contracts/common');
   for (const school of ['nam-phai', 'trung-chau'] as School[]) {
     const chart = makeChart(input, school);
     const views = chartView(chart, school);
     for (const view of views) {
       expect(view.phiFlows).toEqual((chart.phiFlows ?? []).filter(flow => flow.source.index === view.palace.index));
     }
     expect(analysisAvailability(school)).toEqual(['palace-overview','annual-axes','major-fortune','monthly-flow'].map(module => getAnalysisStatus(module as Parameters<typeof getAnalysisStatus>[0], {school})));
   }
 });
});
