import type { ChartStar } from '@/types/chart';
import { compareNatalBeforeAnnual, isAnnualStar } from '@/lib/ziwei/star-classification';
import type { StarView } from '../adapters/chart';

const BOUNDARY_STAR_NAMES = new Set(['Tuần', 'Triệt', 'Tuần Không', 'Triệt Không']);

export interface PalaceStarGroups {
  major: StarView[];
  benefic: StarView[];
  malefic: StarView[];
  allVisible: StarView[];
}

export interface PalaceProjectionOptions {
  showAnnual?: boolean;
  showMutagens?: boolean;
}

function identity(star: ChartStar): string {
  return `${star.name}|${star.source ?? ''}|${star.targetStar ?? ''}`;
}

function minorPriority(star: StarView): number {
  const source = star.fact.source ?? '';
  if (source.endsWith('-mutagen')) return 0;
  if (star.fact.layer === 'void') return 1;
  if (['tough', 'harm', 'wealth', 'helper', 'move', 'romance', 'soft'].includes(star.fact.layer ?? '')) return 2;
  return isAnnualStar(star.fact) ? 4 : 3;
}

/** Shared, fact-preserving star projection for the chart and PNG renderer. */
export function projectPalaceStars(
  stars: StarView[],
  options: PalaceProjectionOptions = {},
): PalaceStarGroups {
  const showAnnual = options.showAnnual ?? true;
  const showMutagens = options.showMutagens ?? true;
  const seen = new Set<string>();
  const visible = stars.filter(({ fact }) => {
    const source = fact.source ?? '';
    if (BOUNDARY_STAR_NAMES.has(fact.name)) return false;
    if (!showAnnual && isAnnualStar(fact)) return false;
    if (!showMutagens && source.endsWith('-mutagen')) return false;
    const key = identity(fact);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const major = visible.filter(star => star.fact.layer === 'major');
  const minor = visible.filter(star => star.fact.layer !== 'major').sort((a, b) =>
    compareNatalBeforeAnnual(a.fact, b.fact) || minorPriority(a) - minorPriority(b),
  );
  return {
    major,
    benefic: minor.filter(star => star.benefic),
    malefic: minor.filter(star => !star.benefic),
    allVisible: visible,
  };
}

export function compactBrightness(value?: string): string | undefined {
  if (!value) return undefined;
  const labels: Record<string, string> = {
    'Miếu': 'M', 'Vượng': 'V', 'Đắc': 'Đ', 'Bình': 'B', 'Hãm': 'H',
    'Đắc địa': 'Đ', 'Miếu địa': 'M', 'Vượng địa': 'V', 'Bình hòa': 'B', 'Hãm địa': 'H',
  };
  return labels[value] ?? value;
}

export function starSourceLabel(star: ChartStar): string | undefined {
  switch (star.source) {
    case 'natal': case 'natal-mutagen': return 'Bản mệnh';
    case 'major': case 'major-mutagen': return 'Đại Vận';
    case 'annual': case 'annual-mutagen': return 'Lưu niên';
    case 'month': case 'monthly': return 'Lưu Nguyệt';
    default: return star.source;
  }
}
