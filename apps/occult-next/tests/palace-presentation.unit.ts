import { describe, expect, it } from 'vitest';
import { BRANCH_GRID, chartView, makeChart } from '../src/lib/adapters/chart';
import type { StarView } from '../src/lib/adapters/chart';
import type { ChartStar } from '@/types/chart';
import { projectPalaceStars } from '../src/lib/components/palace-presentation';
import type { School } from '@/types/chart';

function view(fact: ChartStar, benefic: boolean, tier: 1 | 2 | 3 = 2): StarView {
  return { fact, benefic, tier, annual: fact.source === 'annual' || fact.source === 'annual-mutagen', element: 'Mộc', token: null, brightness: fact.brightness };
}

describe('traditional palace presentation projection', () => {
  it('retains the authoritative four-by-four twelve-branch geometry', () => {
    expect(BRANCH_GRID).toEqual({
      'Tỵ': [1, 1], 'Ngọ': [2, 1], 'Mùi': [3, 1], 'Thân': [4, 1],
      'Thìn': [1, 2], 'Dậu': [4, 2], 'Mão': [1, 3], 'Tuất': [4, 3],
      'Dần': [1, 4], 'Sửu': [2, 4], 'Tý': [3, 4], 'Hợi': [4, 4],
    });
  });

  it('groups each visible fact once, preserves natal-first ordering and excludes boundary labels from columns', () => {
    const stars = [
      view({ name: 'Tử Vi', layer: 'major', source: 'natal', brightness: 'Miếu' }, true, 1),
      view({ name: 'Thiên Khôi', layer: 'helper', source: 'natal' }, true),
      view({ name: 'Kình Dương', layer: 'tough', source: 'natal' }, false),
      view({ name: 'Lưu Thiên Khôi', layer: 'helper', source: 'annual' }, true, 3),
      view({ name: 'Lưu Kình Dương', layer: 'tough', source: 'annual' }, false, 3),
      view({ name: 'Hóa Lộc', layer: 'wealth', source: 'natal-mutagen', targetStar: 'Tử Vi' }, true),
      view({ name: 'Tuần', layer: 'void', source: 'natal' }, false),
      view({ name: 'Triệt', layer: 'void', source: 'natal' }, false),
      view({ name: 'Thiên Khôi', layer: 'helper', source: 'natal' }, true),
    ];
    const groups = projectPalaceStars(stars);
    expect(groups.major.map(star => star.fact.name)).toEqual(['Tử Vi']);
    expect(groups.benefic.map(star => star.fact.name)).toEqual(['Hóa Lộc', 'Thiên Khôi', 'Lưu Thiên Khôi']);
    expect(groups.malefic.map(star => star.fact.name)).toEqual(['Kình Dương', 'Lưu Kình Dương']);
    expect(groups.allVisible).toHaveLength(6);
    expect([...groups.benefic, ...groups.malefic].every(star => star.fact.layer !== 'major')).toBe(true);
  });

  it('filters annual stars and transformations by their source contracts', () => {
    const stars = [
      view({ name: 'Thiên Khôi', layer: 'helper', source: 'natal' }, true),
      view({ name: 'Lưu Thiên Khôi', layer: 'helper', source: 'annual' }, true, 3),
      view({ name: 'Hóa Kỵ', layer: 'harm', source: 'natal-mutagen' }, false),
      view({ name: 'Lưu Hóa Kỵ', layer: 'harm', source: 'annual-mutagen' }, false, 3),
    ];
    expect(projectPalaceStars(stars, { showAnnual: false }).allVisible.map(star => star.fact.name)).toEqual(['Thiên Khôi', 'Hóa Kỵ']);
    expect(projectPalaceStars(stars, { showMutagens: false }).allVisible.map(star => star.fact.name)).toEqual(['Thiên Khôi', 'Lưu Thiên Khôi']);
  });

  it('does not silently truncate dense palace columns', () => {
    const dense = Array.from({ length: 28 }, (_, index) => view({ name: `Phụ tinh ${index + 1}`, layer: 'helper', source: 'natal' }, true));
    const groups = projectPalaceStars(dense);
    expect(groups.benefic).toHaveLength(28);
    expect(groups.malefic).toHaveLength(0);
  });

  it('leaves Vô Chính Diệu explicit when a palace has no main star', () => {
    expect(projectPalaceStars([view({ name: 'Thiên Khôi', layer: 'helper', source: 'natal' }, true)]).major).toEqual([]);
  });

  for (const school of ['nam-phai', 'trung-chau'] as School[]) {
    it(`preserves every classified chart star in ${school}`, () => {
      const chart = makeChart({ solarDate: '1991-09-21', birthHour: 'Dậu', gender: 'female', timezone: '7', annualYear: '2026', flowBase: 'luu-nien' }, school);
      const boundaryNames = new Set(['Tuần', 'Triệt', 'Tuần Không', 'Triệt Không']);
      for (const palace of chartView(chart, school)) {
        const projection = projectPalaceStars(palace.stars);
        expect(projection.benefic.every(star => star.benefic)).toBe(true);
        expect(projection.malefic.every(star => !star.benefic)).toBe(true);
        const uniqueVisible = new Set(palace.stars.filter(star => !boundaryNames.has(star.fact.name)).map(star => `${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}`));
        expect(projection.allVisible).toHaveLength(uniqueVisible.size);
        expect(new Set(projection.allVisible.map(star => `${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}`)).size).toBe(projection.allVisible.length);
      }
    });
  }
});
