import type { ChartData, School } from '@/types/chart';
import type { PalaceView, StarView } from '../adapters/chart';
import { compactBrightness, projectPalaceStars } from './palace-presentation';

export type ChartTextRole = 'header' | 'palace' | 'major' | 'minor' | 'annotation' | 'footer' | 'center' | 'cjk';
export type TextMeasure = (text: string, role: ChartTextRole, weight: number) => number;

/**
 * Khổ lá số là hằng số. Không tùy chọn, năm xem, trường phái hay nội dung nào
 * được phép làm đổi các giá trị này.
 */
export const CHART = {
  cellWidth: 280,
  cellHeight: 340,
  width: 1120,
  height: 1360,
  padding: 13,
  rightColumn: 147,
  palaceY: 27,
  majorY: 52,
  minorY: 77,
  majorLeading: 20,
  minorEndY: 288,
  tagY: 304,
  footerY: 322,
  rowsPerSide: 12,
  maxLeading: 20,
} as const;

export interface ChartText {
  text: string;
  /** Độ sáng của sao (M, V, Đ, B, H), vẽ mờ hơn ngay sau tên. */
  suffix?: string;
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  role: ChartTextRole;
  weight: number;
  token?: string | null;
  identity?: string;
  title?: string;
  /** Bề rộng nền phía sau bốn hóa. */
  badgeWidth?: number;
}

export interface TraditionalCell {
  index: number;
  branch: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  texts: ChartText[];
  stars: Array<{ identity: string; text: string; x: number; y: number; width: number; height: number }>;
}

export interface TraditionalChartLayout {
  width: number;
  height: number;
  columns: number[];
  rows: number[];
  center: { x: number; y: number; width: number; height: number };
  cells: TraditionalCell[];
  grid: Array<{ x: number; y: number; width: number; height: number }>;
  plaques: Array<{ x: number; y: number; width: number; height: number }>;
  metadata: ChartText[];
  markerLabels: Array<{ type: string; x: number; y: number; branches: string[] }>;
  relationshipLines: Array<{ x1: number; y1: number; x2: number; y2: number; role: string }>;
  starCount: number;
  phiCount: number;
  fontSizes: Record<ChartTextRole, number>;
}

export interface ChartLayoutOptions {
  showAnnual?: boolean;
  showMutagens?: boolean;
  /** Cung đang chọn khi Phi Hóa bật; null khi tắt. */
  phiIndex?: number | null;
  relationships?: Array<{ branch: string; targets: Array<{ branch: string; role: string }> }>;
}

type CellBounds = Pick<TraditionalCell, 'x' | 'y' | 'width' | 'height'>;

/** Return the midpoint of the shared edge between two adjacent chart cells. */
export function sharedEdgeMidpoint(a: CellBounds, b: CellBounds): { x: number; y: number } | null {
  const epsilon = 0.01;
  const overlap = (startA: number, sizeA: number, startB: number, sizeB: number) => ({
    start: Math.max(startA, startB),
    end: Math.min(startA + sizeA, startB + sizeB),
  });
  const vertical = overlap(a.y, a.height, b.y, b.height);
  if (vertical.end - vertical.start > epsilon && Math.abs(a.x + a.width - b.x) <= epsilon) {
    return { x: (a.x + a.width + b.x) / 2, y: (vertical.start + vertical.end) / 2 };
  }
  if (vertical.end - vertical.start > epsilon && Math.abs(b.x + b.width - a.x) <= epsilon) {
    return { x: (b.x + b.width + a.x) / 2, y: (vertical.start + vertical.end) / 2 };
  }
  const horizontal = overlap(a.x, a.width, b.x, b.width);
  if (horizontal.end - horizontal.start > epsilon && Math.abs(a.y + a.height - b.y) <= epsilon) {
    return { x: (horizontal.start + horizontal.end) / 2, y: (a.y + a.height + b.y) / 2 };
  }
  if (horizontal.end - horizontal.start > epsilon && Math.abs(b.y + b.height - a.y) <= epsilon) {
    return { x: (horizontal.start + horizontal.end) / 2, y: (b.y + b.height + a.y) / 2 };
  }
  return null;
}

const positions: Record<string, [number, number]> = {
  Tỵ: [0, 0], Ngọ: [1, 0], Mùi: [2, 0], Thân: [3, 0],
  Thìn: [0, 1], Dậu: [3, 1], Mão: [0, 2], Tuất: [3, 2],
  Dần: [0, 3], Sửu: [1, 3], Tý: [2, 3], Hợi: [3, 3],
};

const fontSizes: Record<ChartTextRole, number> = {
  header: 13.5, palace: 17, major: 17.5, minor: 14, annotation: 13, footer: 13, center: 15.5, cjk: 13,
};

const isMutagen = (star: StarView) => !!star.fact.source?.endsWith('-mutagen');
const starIdentity = (star: StarView) => `${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}`;

/** "Lưu Thiên Mã" hiện là "L. Thiên Mã"; tên đủ nằm trong title và aria-label. */
function starText(star: StarView): { text: string; suffix?: string; title: string } {
  const name = star.fact.name;
  const suffix = star.brightness ? compactBrightness(star.brightness) : undefined;
  return {
    text: name.startsWith('Lưu ') && star.annual ? `L. ${name.slice(4)}` : name,
    suffix,
    title: `${name}${star.brightness ? `, ${star.brightness}` : ''}${star.fact.targetStar ? `, ${star.fact.targetStar}` : ''}`,
  };
}

function temporalLabels(view: PalaceView): string[] {
  const { palace } = view;
  return [
    palace.majorFortune?.active ? 'Đại vận hiện tại' : '',
    palace.isSmallLimitPalace ? 'Tiểu Hạn' : '',
    palace.isTaiTuePalace ? 'Lưu Thái Tuế' : '',
    palace.isLuuNienDaiVan ? 'Lưu niên Đại Vận' : '',
    palace.majorPalaceName ? `ĐV ${palace.majorPalaceName}` : '',
    palace.annualPalaceName ? `LN ${palace.annualPalaceName}` : '',
  ].filter(Boolean);
}

/** Gộp nhãn bằng dấu phẩy, tối đa hai dòng. */
function wrapLabels(labels: string[], maxWidth: number, measure: TextMeasure): string[] {
  const lines: string[] = [];
  for (const label of labels) {
    const last = lines.at(-1);
    const joined = last ? `${last}, ${label}` : label;
    if (last && measure(joined, 'annotation', 600) <= maxWidth) lines[lines.length - 1] = joined;
    else lines.push(label);
  }
  return lines;
}

/** Bên nào quá sức chứa thì phần dư xuống cuối cột kia. */
export function balanceSides<T>(left: T[], right: T[], capacity: number = CHART.rowsPerSide): [T[], T[]] {
  const a = [...left];
  const b = [...right];
  if (a.length > capacity) b.push(...a.splice(capacity));
  else if (b.length > capacity) a.push(...b.splice(capacity));
  return [a, b];
}

function buildCell(view: PalaceView, options: ChartLayoutOptions, measure: TextMeasure): TraditionalCell {
  const [column, row] = positions[view.palace.branch]!;
  const { palace } = view;
  const { cellWidth: width, cellHeight: height, padding } = CHART;
  const texts: ChartText[] = [];
  const stars: TraditionalCell['stars'] = [];
  // Hai cột đối xứng: cột trái căn trái sát lề, cột phải căn phải sát lề.
  const columns = [padding, width - padding];
  const columnAnchor = ['start', 'end'] as const;

  texts.push({ text: palace.name, x: padding, y: CHART.palaceY, anchor: 'start', role: 'palace', weight: 600 });
  if (palace.isThan) texts.push({ text: '<Thân>', x: padding + measure(palace.name, 'palace', 600) + 10, y: CHART.palaceY, anchor: 'start', role: 'annotation', weight: 600 });
  if (palace.majorFortune) texts.push({ text: `${palace.majorFortune.start}–${palace.majorFortune.end}`, x: width - padding, y: CHART.palaceY, anchor: 'end', role: 'header', weight: 400 });

  const addStar = (star: StarView, x: number, y: number, role: 'major' | 'minor', anchor: 'start' | 'middle' | 'end' = 'start') => {
    const label = starText(star);
    const weight = role === 'major' || star.tier === 1 || isMutagen(star) ? 600 : 400;
    const full = label.suffix ? `${label.text} ${label.suffix}` : label.text;
    const measured = measure(full, role, weight);
    const identity = starIdentity(star);
    texts.push({ ...label, x, y, anchor, role, weight, token: star.token, identity, badgeWidth: isMutagen(star) ? measured + 8 : undefined });
    stars.push({ identity, text: full, x: anchor === 'middle' ? x - measured / 2 : anchor === 'end' ? x - measured : x, y: y - fontSizes[role], width: measured, height: fontSizes[role] * 1.25 });
  };

  // Khoảng dòng tính từ lá số đủ mọi lớp sao, nên bật tắt sao không làm nhảy dòng.
  const every = projectPalaceStars(view.stars);
  const shown = projectPalaceStars(view.stars, { showAnnual: options.showAnnual ?? true, showMutagens: options.showMutagens ?? true });
  const [fullLeft, fullRight] = balanceSides(every.benefic, every.malefic);
  const rows = Math.max(fullLeft.length, fullRight.length);
  // Mỗi chính tinh một dòng, nên phụ tinh bắt đầu thấp hơn khi cung có nhiều chính tinh.
  const minorStart = CHART.minorY + Math.max(0, every.major.length - 1) * CHART.majorLeading;
  const tags = wrapLabels(temporalLabels(view), width - padding * 2, measure);
  const end = CHART.minorEndY - Math.max(0, tags.length - 1) * 14;
  const leading = Math.min(CHART.maxLeading, (end - minorStart) / Math.max(1, rows - 1));

  // Chính tinh xếp dọc, mỗi sao một dòng, căn giữa ô.
  if (shown.major.length) shown.major.forEach((star, i) => addStar(star, width / 2, CHART.majorY + i * CHART.majorLeading, 'major', 'middle'));
  else texts.push({ text: 'Vô chính diệu', x: width / 2, y: CHART.majorY, anchor: 'middle', role: 'major', weight: 400, token: '--muted' });

  balanceSides(shown.benefic, shown.malefic).forEach((side, i) => side.forEach((star, line) => addStar(star, columns[i]!, minorStart + line * leading, 'minor', columnAnchor[i])));

  tags.forEach((tag, i) => texts.push({ text: tag, x: padding, y: CHART.tagY - (tags.length - 1 - i) * 14, anchor: 'start', role: 'annotation', weight: 600 }));

  const stemBranch = `${palace.stem ?? ''} ${palace.branch}`.trim();
  texts.push({ text: stemBranch, x: padding, y: CHART.footerY, anchor: 'start', role: 'footer', weight: 400 });
  texts.push({ text: view.branchHan, x: padding + measure(stemBranch, 'footer', 400) + 6, y: CHART.footerY, anchor: 'start', role: 'cjk', weight: 400 });
  if (palace.changSheng) texts.push({ text: palace.changSheng, x: width / 2 + 8, y: CHART.footerY, anchor: 'middle', role: 'footer', weight: 400 });
  const months = palace.flowMonths?.map(item => item.month).join(', ');
  if (months) texts.push({ text: `Tháng ${months}`, x: width - padding, y: CHART.footerY, anchor: 'end', role: 'footer', weight: 400 });

  return { index: palace.index, branch: palace.branch, name: palace.name, x: column * width, y: row * height, width, height, texts, stars };
}

function metadataRows(chart: ChartData, school: School): Array<[string, string]> {
  return [
    ['Trường phái', school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'],
    ['Dương lịch', `${chart.solar.day}/${chart.solar.month}/${chart.solar.year}, giờ ${chart.birthHourBranch}`],
    ['Âm lịch', `${chart.lunar.day}/${chart.lunar.month}${chart.lunar.leap ? ' nhuận' : ''} năm ${chart.yearStem} ${chart.yearBranch}`],
    ['Năm, tháng', `${chart.yearStem} ${chart.yearBranch}, ${chart.birthMonthStem} ${chart.birthMonthBranch}`],
    ['Ngày, giờ', `${chart.birthDayStem} ${chart.birthDayBranch}, ${chart.birthHourStem} ${chart.birthHourBranch}`],
    ['Mệnh, Cục', `${chart.menhElement}, ${chart.cuc.name}`],
    ['Tương quan', chart.cucMenhRelation.label],
    ['Âm dương', `${chart.yearPolarity}, đi ${chart.direction}`],
    ['Năm xem', `${chart.annualYear}, ${chart.nominalAge} tuổi`],
  ];
}

/** Điểm chạm của mỗi cung trên viền vùng giữa. */
function innerAnchor(branch: string): { x: number; y: number } {
  const [column, row] = positions[branch]!;
  const x = [CHART.cellWidth, CHART.cellWidth * 1.5, CHART.cellWidth * 2.5, CHART.cellWidth * 3][column]!;
  const y = [CHART.cellHeight, CHART.cellHeight * 1.5, CHART.cellHeight * 2.5, CHART.cellHeight * 3][row]!;
  return { x, y };
}

export function buildTraditionalChartLayout(
  views: PalaceView[],
  chart: ChartData,
  school: School,
  measure: TextMeasure,
  options: ChartLayoutOptions = {},
): TraditionalChartLayout {
  const { cellWidth, cellHeight, width, height } = CHART;
  const cells = views.map(view => buildCell(view, options, measure));
  const center = { x: cellWidth, y: cellHeight, width: cellWidth * 2, height: cellHeight * 2 };
  const grid = Array.from({ length: 16 }, (_, i) => ({ x: (i % 4) * cellWidth, y: Math.floor(i / 4) * cellHeight, width: cellWidth, height: cellHeight }));

  const plaqueX = 370;
  const plaqueWidth = 380;
  const plaqueY = cellHeight + 136;
  const metadata: ChartText[] = [];
  const plaques = [{ x: plaqueX, y: plaqueY, width: plaqueWidth, height: 290 }];
  metadataRows(chart, school).forEach(([label, value], i) => {
    const y = plaqueY + 34 + i * 29;
    metadata.push({ text: label, x: plaqueX + 22, y, anchor: 'start', role: 'center', weight: 400, token: '--muted' });
    metadata.push({ text: value, x: plaqueX + 128, y, anchor: 'start', role: 'center', weight: 500 });
  });

  const phiView = options.phiIndex == null ? undefined : views.find(view => view.palace.index === options.phiIndex);
  if (phiView) {
    plaques.push({ x: plaqueX, y: plaqueY + 302, width: plaqueWidth, height: 146 });
    metadata.push({ text: `Phi Hóa từ cung ${phiView.palace.name}`, x: plaqueX + 22, y: plaqueY + 331, anchor: 'start', role: 'center', weight: 600 });
    phiView.phiFlows.forEach((flow, i) => metadata.push({
      text: `Hóa ${flow.mutagen}, ${flow.starName}${flow.self ? ', tự hóa' : flow.target ? ` đến ${flow.target.name}` : ', chưa có đích'}`,
      x: plaqueX + 22, y: plaqueY + 358 + i * 24, anchor: 'start', role: 'center', weight: 400,
      identity: `phi|${phiView.palace.index}|${flow.mutagen}|${flow.starName}|${flow.target?.index ?? 'none'}`,
    }));
  }

  const markerLabels: TraditionalChartLayout['markerLabels'] = [];
  for (const marker of chart.voidMarkers ?? []) {
    const a = cells.find(cell => cell.branch === marker.branches[0]);
    const b = cells.find(cell => cell.branch === marker.branches[1]);
    const midpoint = a && b ? sharedEdgeMidpoint(a, b) : null;
    if (midpoint) markerLabels.push({ type: marker.type, ...midpoint, branches: marker.branches.slice(0, 2) });
  }

  const relationshipLines = (options.relationships ?? []).flatMap(relation => relation.targets
    .filter(target => target.branch !== relation.branch)
    .map(target => {
      const from = innerAnchor(relation.branch);
      const to = innerAnchor(target.branch);
      return { x1: from.x, y1: from.y, x2: to.x, y2: to.y, role: target.role };
    }));

  return {
    width, height, columns: Array(4).fill(cellWidth), rows: Array(4).fill(cellHeight),
    center, cells, grid, plaques, metadata, markerLabels, relationshipLines,
    starCount: cells.reduce((sum, cell) => sum + cell.stars.length, 0),
    phiCount: phiView?.phiFlows.length ?? 0,
    fontSizes,
  };
}

export function browserTextMeasure(): TextMeasure {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) throw new Error('Canvas text measurement is unavailable.');
  return (text, role, weight) => {
    context.font = `${weight} ${fontSizes[role]}px ${role === 'cjk' ? '"Noto Serif TC", serif' : '"Hanken Grotesk Variable", sans-serif'}`;
    return Math.ceil(context.measureText(text).width * 100) / 100;
  };
}

export function getTextBox(text: ChartText, measure: TextMeasure): { left: number; right: number; top: number; bottom: number } {
  const width = measure(text.suffix ? `${text.text} ${text.suffix}` : text.text, text.role, text.weight);
  const left = text.anchor === 'start' ? text.x : text.anchor === 'end' ? text.x - width : text.x - width / 2;
  return { left, right: left + width, top: text.y - fontSizes[text.role], bottom: text.y + fontSizes[text.role] * 0.24 };
}
