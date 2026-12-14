import { getEngine } from '@/lib/ziwei/chart';
import { parseZiweiCalculationInput } from '@/lib/ziwei/calculation-input';
import { isAnnualStar, isBeneficStar, starTier } from '@/lib/ziwei/star-classification';
import { correctedBrightness } from '@/lib/ziwei/analysis/knowledge/corrected-brightness';
import type { BirthInput, ChartData, ChartPalace, ChartStar, ChartPhiFlow, ChartVoidMarker, School } from '@/types/chart';

/** Position matches the existing CompactChart geometry. */
export const BRANCH_GRID: Record<string, [number, number]> = {
  'Tỵ': [1,1], 'Ngọ': [2,1], 'Mùi': [3,1], 'Thân': [4,1],
  'Thìn': [1,2], 'Dậu': [4,2], 'Mão': [1,3], 'Tuất': [4,3],
  'Dần': [1,4], 'Sửu': [2,4], 'Tý': [3,4], 'Hợi': [4,4]
};
const BRANCH_HAN: Record<string,string> = { 'Tý':'子', 'Sửu':'丑', 'Dần':'寅', 'Mão':'卯', 'Thìn':'辰', 'Tỵ':'巳', 'Ngọ':'午', 'Mùi':'未', 'Thân':'申', 'Dậu':'酉', 'Tuất':'戌', 'Hợi':'亥' };
const ELEMENT_TOKENS: Record<string,string> = { 'Mộc':'--element-moc', 'Hỏa':'--element-hoa', 'Thổ':'--element-tho', 'Kim':'--element-kim', 'Thủy':'--element-thuy' };
const MUTAGEN_TOKENS: Record<string,string> = { 'Lộc':'--mutagen-loc', 'Quyền':'--mutagen-quyen', 'Khoa':'--mutagen-khoa', 'Kỵ':'--mutagen-ky' };
export interface StarView { fact: ChartStar; brightness?: string; element: string; token: string | null; tier: 1 | 2 | 3; annual: boolean; benefic: boolean; }
export interface PalaceView { palace: ChartPalace; column: number; row: number; markers: string[]; voidMarkers: ChartVoidMarker[]; branchHan: string; stars: StarView[]; phiFlows: ChartPhiFlow[]; }
export function starView(star: ChartStar, branch: string, school: School): StarView {
  const element = getEngine(school)?.elementForStar(star.name) ?? '';
  const mutagen = (star.source ?? '').endsWith('-mutagen') ? Object.keys(MUTAGEN_TOKENS).find(m => star.name.includes(m)) : undefined;
  return { fact: star, brightness: correctedBrightness(star.name, branch, star.brightness), element, token: mutagen ? MUTAGEN_TOKENS[mutagen]! : ELEMENT_TOKENS[element] ?? null, tier: starTier(star), annual: isAnnualStar(star), benefic: isBeneficStar(star) };
}
export function chartView(data: ChartData, school: School = 'nam-phai'): PalaceView[] {
  return data.palaces.map((palace) => {
    const position = BRANCH_GRID[palace.branch];
    if (!position) throw new Error(`Unknown palace branch: ${palace.branch}`);
    const voidMarkers = (data.voidMarkers ?? []).filter(marker => marker.branches.includes(palace.branch));
    return { palace, column: position[0], row: position[1], branchHan: BRANCH_HAN[palace.branch] ?? '', phiFlows: (data.phiFlows ?? []).filter(flow => flow.source.index === palace.index), markers: voidMarkers.map(marker => marker.type), voidMarkers, stars: (palace.stars ?? []).map(star => starView(star, palace.branch, school)) };
  });
}
export function makeChart(input: BirthInput, school: School): ChartData {
  parseZiweiCalculationInput(input);
  const engine = getEngine(school);
  if (!engine) throw new Error('Trường phái không được hỗ trợ.');
  return engine.calculate(input);
}
