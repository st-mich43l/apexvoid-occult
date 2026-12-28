import { calculateForAnnualYear } from '@/lib/ziwei/chart';
import { analyzeAnnualAxes } from '@/lib/ziwei/analysis/modules/annual-axes';
import { ANNUAL_AXIS_DOMAINS, type AnnualAxisDomain } from '@/lib/ziwei/analysis/contracts/annual-axes';
import { analyzeAnnualAxesV15 } from '@/lib/ziwei/analysis/modules/annual-axes/v0.15/analyze';
import { ANNUAL_AXIS_BAND_LABEL_VI, annualAxisGapVi } from '@/lib/ziwei/presentation/annual-axes-labels';
export { explainAnnualAxis } from '@/lib/ziwei/analysis/modules/annual-axes/explain';
export { explainAnnualAxisV15 } from '@/lib/ziwei/analysis/modules/annual-axes/v0.15/explain';
import type { BirthInput, School } from '@/types/chart';

/** `gap`: phần còn thiếu của điểm, null khi không thiếu gì. */
export interface AxisPoint { score: number; band: string; gap: string | null }
export type YearPoints = Record<AnnualAxisDomain, AxisPoint | null>;

/** Điểm một năm, lấy nguyên từ mô-đun đã phát hành. Trả null với năm trước khi sinh. */
export function pointsForYear(input: BirthInput, school: School, year: number): YearPoints | null {
  if (year < Number(input.solarDate.slice(0, 4))) return null;
  const { axes } = analyzeAnnualAxes(calculateForAnnualYear(school, input, year), { school });
  return Object.fromEntries(ANNUAL_AXIS_DOMAINS.map(domain => {
    const axis = axes[domain];
    return [domain, axis.status === 'unavailable' ? null : {
      score: axis.score, band: ANNUAL_AXIS_BAND_LABEL_VI[axis.band], gap: annualAxisGapVi(axis),
    }];
  })) as YearPoints;
}

/** Năm mức của V0.15, cùng tên với phiếu thẩm định. */
const PREVIEW_BAND_LABEL_VI: Record<string, string> = {
  'very-favourable': 'Rất thuận',
  favourable: 'Thuận',
  average: 'Bình thường',
  careful: 'Cẩn trọng',
  difficult: 'Khó khăn',
};

/** Điểm một năm theo V0.15, bản nghiên cứu; chỉ dùng cho chế độ xem trước. */
export function previewForYear(input: BirthInput, school: School, year: number): YearPoints | null {
  if (year < Number(input.solarDate.slice(0, 4))) return null;
  const { axes } = analyzeAnnualAxesV15(calculateForAnnualYear(school, input, year), school);
  return Object.fromEntries(ANNUAL_AXIS_DOMAINS.map(domain => {
    const { score, band } = axes[domain];
    return [domain, score === null || band === null ? null : { score, band: PREVIEW_BAND_LABEL_VI[band]!, gap: null }];
  })) as YearPoints;
}

export interface YearReading {
  highest: AnnualAxisDomain;
  lowest: AnnualAxisDomain;
  /** Thay đổi lớn nhất so với năm trước; null khi không có năm trước hoặc lệch dưới 1 điểm. */
  rise: { domain: AnnualAxisDomain; delta: number } | null;
  fall: { domain: AnnualAxisDomain; delta: number } | null;
}

export function readYear(current: YearPoints, previous: YearPoints | null | undefined): YearReading | null {
  const scored = ANNUAL_AXIS_DOMAINS.filter(domain => current[domain]).sort((a, b) => current[b]!.score - current[a]!.score);
  if (scored.length < 2) return null;
  const deltas = scored
    .filter(domain => previous?.[domain])
    .map(domain => ({ domain, delta: current[domain]!.score - previous![domain]!.score }))
    .sort((a, b) => b.delta - a.delta);
  const rise = deltas[0]; const fall = deltas[deltas.length - 1];
  return {
    highest: scored[0]!, lowest: scored[scored.length - 1]!,
    rise: rise && rise.delta >= 1 ? rise : null,
    fall: fall && fall.delta <= -1 ? fall : null,
  };
}
