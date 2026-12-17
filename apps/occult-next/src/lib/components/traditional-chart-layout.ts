import type { ChartData, School } from '@/types/chart';
import type { PalaceView, StarView } from '../adapters/chart';
import { compactBrightness, projectPalaceStars } from './palace-presentation';

export type ChartTextRole = 'header' | 'palace' | 'major' | 'minor' | 'annotation' | 'footer' | 'center' | 'title' | 'figure';
export type TextMeasure = (text: string, role: ChartTextRole, weight: number) => number;

/**
 * Khổ lá số. Ô cung chỉ cao thêm khi một cung thật sự không đủ chỗ cho đủ sao;
 * bật tắt tùy chọn hiển thị không bao giờ làm đổi khổ.
 */
export const CHART = {
  cellWidth: 280,
  baseCellHeight: 318,
  padding: 12,
  headerY: 28,
  majorY: 54,
  majorLeading: 23,
  minorY: 78,
  minorMinLeading: 16.5,
  minorMaxLeading: 19,
  tagLeading: 15,
  footerGap: 13,
} as const;

export const CHART_TYPOGRAPHY = {
  header: { size: 13, weight: 500, family: 'Be Vietnam Pro' },
  palace: { size: 15.5, weight: 700, family: 'Be Vietnam Pro' },
  major: { size: 19, weight: 700, family: 'Lora Variable' },
  minor: { size: 14, weight: 500, family: 'Be Vietnam Pro' },
  annotation: { size: 12.5, weight: 600, family: 'Be Vietnam Pro' },
  footer: { size: 13, weight: 500, family: 'Be Vietnam Pro' },
  center: { size: 15.5, weight: 600, family: 'Be Vietnam Pro' },
  title: { size: 42, weight: 500, family: 'Noto Serif Display Variable' },
  figure: { size: 26, weight: 500, family: 'Noto Serif Display Variable' },
} as const;
export const CHART_WEIGHTS = { majorRegular: 400, minorImportant: 700, centerLabel: 400, centerEmphasis: 600 } as const;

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
  metadata: ChartText[];
  markerLabels: Array<{ type: string; x: number; y: number; branches: string[]; vertical: boolean }>;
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
  /**
   * Điện thoại: ô cung hẹp lại đúng bằng nội dung cần (tối thiểu 200), tên cung xuống dòng riêng.
   * Lá số cao hơn, nên khi vừa khít bề ngang màn hình, chữ lớn hơn.
   */
  compact?: boolean;
}

/** Kích thước một ô cung: bề rộng, lề, và độ dịch xuống của phần thân khi tên cung có dòng riêng. */
interface CellMetrics { width: number; padding: number; top: number; compact: boolean }
const DESKTOP_METRICS: CellMetrics = { width: CHART.cellWidth, padding: CHART.padding, top: 0, compact: false };
const COMPACT_MIN_WIDTH = 200;
const COMPACT_PADDING = 10;
const COMPACT_TOP = 18;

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

const fontSizes: Record<ChartTextRole, number> = Object.fromEntries(
  Object.entries(CHART_TYPOGRAPHY).map(([role, value]) => [role, value.size]),
) as Record<ChartTextRole, number>;

const isMutagen = (star: StarView) => !!star.fact.source?.endsWith('-mutagen');
const starIdentity = (star: StarView) => `${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}`;

function starText(star: StarView): { text: string; suffix?: string; title: string } {
  const name = star.fact.name;
  const suffix = star.brightness ? compactBrightness(star.brightness) : undefined;
  return {
    text: star.annual && name.startsWith('Lưu ') ? `L. ${name.slice(4)}` : name,
    suffix,
    title: `${name}${star.brightness ? `, ${star.brightness}` : ''}${star.fact.targetStar ? `, ${star.fact.targetStar}` : ''}`,
  };
}

function temporalLabels(view: PalaceView): string[] {
  const { palace } = view;
  return [
    palace.isThan ? 'Thân cư' : '',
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

/** Chiều cao vừa đủ cho một cung, tính trên đủ mọi lớp sao. */
function cellNeeds(view: PalaceView, measure: TextMeasure, metrics: CellMetrics = DESKTOP_METRICS) {
  const every = projectPalaceStars(view.stars);
  const rows = Math.max(every.benefic.length, every.malefic.length);
  // Mỗi chính tinh một dòng, nên phụ tinh bắt đầu thấp hơn khi cung có nhiều chính tinh.
  const minorStart = CHART.minorY + metrics.top + Math.max(0, every.major.length - 1) * CHART.majorLeading;
  const tags = wrapLabels(temporalLabels(view), metrics.width - metrics.padding * 2, measure);
  const footer = CHART.footerGap + 19 + tags.length * CHART.tagLeading;
  return { rows, minorStart, tags, footer, height: minorStart + Math.max(0, rows - 1) * CHART.minorMinLeading + footer };
}

/** Bề rộng tối thiểu để mọi chữ của cung nằm gọn, tính trên đủ mọi lớp sao. */
function compactWidthNeeds(view: PalaceView, measure: TextMeasure): number {
  const { palace } = view;
  const every = projectPalaceStars(view.stars);
  const gap = 12;
  const starWidth = (star: StarView, role: 'major' | 'minor') => {
    const label = starText(star);
    const weight = role === 'major' ? CHART_TYPOGRAPHY.major.weight : CHART_WEIGHTS.minorImportant;
    return measure(label.suffix ? `${label.text} ${label.suffix}` : label.text, role, weight);
  };
  const line = (role: ChartTextRole, text: string) => measure(text, role, CHART_TYPOGRAPHY[role].weight);
  const fortune = palace.majorFortune ? `${palace.majorFortune.start}–${palace.majorFortune.end}` : '';
  const months = palace.flowMonths?.map(item => item.month).join(', ');
  const rows = Math.max(every.benefic.length, every.malefic.length);
  const minorRows = Array.from({ length: rows }, (_, i) => (every.benefic[i] ? starWidth(every.benefic[i]!, 'minor') : 0) + (every.malefic[i] ? starWidth(every.malefic[i]!, 'minor') : 0) + gap);
  return Math.max(
    line('header', `${palace.stem ?? ''} ${palace.branch}`.trim()) + gap + (fortune ? line('header', fortune) : 0),
    line('palace', palace.name),
    line('major', 'Vô chính diệu'),
    ...every.major.map(star => starWidth(star, 'major')),
    ...minorRows,
    ...temporalLabels(view).map(label => line('annotation', label)),
    (palace.changSheng ? line('footer', palace.changSheng) : 0) + gap + (months ? line('footer', `Tháng ${months}`) : 0),
  ) + COMPACT_PADDING * 2;
}

function buildCell(view: PalaceView, options: ChartLayoutOptions, measure: TextMeasure, height: number, metrics: CellMetrics = DESKTOP_METRICS): TraditionalCell {
  const [column, row] = positions[view.palace.branch]!;
  const { palace } = view;
  const { width, padding, top } = metrics;
  const texts: ChartText[] = [];
  const stars: TraditionalCell['stars'] = [];
  const weightOf = (role: ChartTextRole) => CHART_TYPOGRAPHY[role].weight;
  // Cột trái căn trái sát lề, cột phải căn phải sát lề.
  const columns = [padding, width - padding];
  const columnAnchor = ['start', 'end'] as const;

  texts.push({ text: `${palace.stem ?? ''} ${palace.branch}`.trim(), x: padding, y: CHART.headerY, anchor: 'start', role: 'header', weight: weightOf('header') });
  texts.push({ text: palace.name, x: width / 2, y: CHART.headerY + (metrics.compact ? COMPACT_TOP : 0), anchor: 'middle', role: 'palace', weight: weightOf('palace') });
  if (palace.majorFortune) texts.push({ text: `${palace.majorFortune.start}–${palace.majorFortune.end}`, x: width - padding, y: CHART.headerY, anchor: 'end', role: 'header', weight: weightOf('header') });

  const addStar = (star: StarView, x: number, y: number, role: 'major' | 'minor', anchor: 'start' | 'middle' | 'end' = 'start') => {
    const label = starText(star);
    const weight = role === 'minor' && (star.tier === 1 || isMutagen(star)) ? CHART_WEIGHTS.minorImportant : weightOf(role);
    const full = label.suffix ? `${label.text} ${label.suffix}` : label.text;
    const measured = measure(full, role, weight);
    const identity = starIdentity(star);
    texts.push({ ...label, x, y, anchor, role, weight, token: star.token, identity, badgeWidth: isMutagen(star) ? measured + 8 : undefined });
    stars.push({ identity, text: full, x: anchor === 'middle' ? x - measured / 2 : anchor === 'end' ? x - measured : x, y: y - fontSizes[role], width: measured, height: fontSizes[role] * 1.25 });
  };

  // Khoảng dòng tính từ lá số đủ mọi lớp sao, nên bật tắt sao không làm nhảy dòng.
  const { rows, minorStart, tags, footer } = cellNeeds(view, measure, metrics);
  const shown = projectPalaceStars(view.stars, { showAnnual: options.showAnnual ?? true, showMutagens: options.showMutagens ?? true });
  const leading = Math.min(CHART.minorMaxLeading, (height - footer - minorStart) / Math.max(1, rows - 1));

  if (shown.major.length) shown.major.forEach((star, i) => addStar(star, width / 2, CHART.majorY + top + i * CHART.majorLeading, 'major', 'middle'));
  else texts.push({ text: 'Vô chính diệu', x: width / 2, y: CHART.majorY + top, anchor: 'middle', role: 'major', weight: CHART_WEIGHTS.majorRegular, token: '--muted' });
  [shown.benefic, shown.malefic].forEach((side, i) => side.forEach((star, line) => addStar(star, columns[i]!, minorStart + line * leading, 'minor', columnAnchor[i])));

  const footerY = height - CHART.footerGap;
  tags.forEach((tag, i) => texts.push({ text: tag, x: padding, y: footerY - (tags.length - i) * CHART.tagLeading - 2, anchor: 'start', role: 'annotation', weight: weightOf('annotation') }));
  if (palace.changSheng) texts.push({ text: palace.changSheng, x: padding, y: footerY, anchor: 'start', role: 'footer', weight: weightOf('footer') });
  const months = palace.flowMonths?.map(item => item.month).join(', ');
  if (months) texts.push({ text: `Tháng ${months}`, x: width - padding, y: footerY, anchor: 'end', role: 'footer', weight: weightOf('footer') });

  return { index: palace.index, branch: palace.branch, name: palace.name, x: column * width, y: row * height, width, height, texts, stars };
}

const HOURS = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const ELEMENTS: Array<[string, string]> = [['Mộc', '--element-moc'], ['Hỏa', '--element-hoa'], ['Thổ', '--element-tho'], ['Kim', '--element-kim'], ['Thủy', '--element-thuy']];

/** Vùng giữa: thân chủ, bốn trụ, tám thông tin chính, Phi Hóa khi bật, chú giải. */
function centerTexts(chart: ChartData, school: School, center: CellBounds, phiView?: PalaceView, compact = false): ChartText[] {
  const out: ChartText[] = [];
  const add = (text: string, x: number, y: number, role: ChartTextRole, anchor: ChartText['anchor'] = 'start', extra: Partial<ChartText> = {}) =>
    out.push({ text, x: center.x + x, y: center.y + y, anchor, role, weight: CHART_TYPOGRAPHY[role].weight, ...extra });
  const muted = { token: '--muted', weight: CHART_WEIGHTS.centerLabel } as const;
  const middle = center.width / 2;

  add(`${chart.yearStem} ${chart.yearBranch}`, middle, 70, 'title', 'middle');
  add(`${school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}, ${chart.menhElement} mệnh, ${chart.cuc.name}`, middle, 102, 'center', 'middle', { token: '--gold' });

  const hour = HOURS.indexOf(chart.birthHourBranch === 'Tị' ? 'Tỵ' : chart.birthHourBranch);
  const pillars: Array<[string, string, string, string]> = [
    ['Năm', String(chart.solar.year), `âm ${chart.lunar.year}`, `${chart.yearStem} ${chart.yearBranch}`],
    ['Tháng', String(chart.solar.month), `âm ${chart.lunar.month}${chart.lunar.leap ? ' nhuận' : ''}`, `${chart.birthMonthStem} ${chart.birthMonthBranch}`],
    ['Ngày', String(chart.solar.day), `âm ${chart.lunar.day}`, `${chart.birthDayStem} ${chart.birthDayBranch}`],
    ['Giờ', hour < 0 ? chart.birthHourBranch : `${(hour * 2 + 23) % 24}–${(hour * 2 + 1) % 24}`, `giờ ${chart.birthHourBranch}`, `${chart.birthHourStem} ${chart.birthHourBranch}`],
  ];
  pillars.forEach(([label, solar, lunar, stemBranch], i) => {
    const x = compact ? 20 + (i + 0.5) * (center.width - 40) / 4 : 85 + i * 130;
    add(label, x, 156, 'footer', 'middle', muted);
    add(solar, x, 186, 'figure', 'middle');
    add(lunar, x, 208, 'footer', 'middle', muted);
    add(stemBranch, x, 234, 'center', 'middle', { token: '--gold' });
  });

  const name = (palace?: { name: string } | null) => palace?.name ?? 'Chưa có dữ liệu';
  const facts: Array<[string, string]> = [
    ['Bản mệnh', chart.menhElement], ['Cục', chart.cuc.name],
    ['Mệnh và Cục', chart.cucMenhRelation.label], ['Âm dương', `${chart.yearPolarity}, đi ${chart.direction}`],
    ['Thân cư', name(chart.palaces.find(palace => palace.index === chart.thanIndex))],
    ['Đại vận hiện tại', chart.majorFortunePalace ? `${chart.majorFortunePalace.name}${chart.majorFortunePalace.majorFortune ? `, ${chart.majorFortunePalace.majorFortune.start}–${chart.majorFortunePalace.majorFortune.end}` : ''}` : name(null)],
    ['Năm xem', `${chart.annualYear}, ${chart.annualStem} ${chart.annualBranch}`], ['Tuổi mụ', `${chart.nominalAge} tuổi`],
  ];
  facts.forEach(([label, value], i) => {
    const x = i % 2 ? middle + (compact ? 16 : 26) : (compact ? 28 : 46);
    const y = 290 + Math.floor(i / 2) * 47;
    add(label, x, y, 'footer', 'start', muted);
    add(value, x, y + 20, 'center');
  });

  if (phiView) {
    add(`Phi Hóa từ cung ${phiView.palace.name}`, compact ? 28 : 46, compact ? 482 : 498, 'center', 'start', { token: '--gold' });
    phiView.phiFlows.forEach((flow, i) => add(
      `${flow.mutagen}: ${flow.starName}${flow.self ? ', tự hóa' : flow.target ? `, đến ${flow.target.name}` : ', chưa có đích'}`,
      // Điện thoại: mỗi lần Phi Hóa một dòng, vì hai cột không đủ bề ngang.
      compact ? 28 : i % 2 ? middle + 26 : 46, compact ? 504 + i * 20 : 522 + Math.floor(i / 2) * 22, 'footer', 'start',
      { identity: `phi|${phiView.palace.index}|${flow.mutagen}|${flow.starName}|${flow.target?.index ?? 'none'}` },
    ));
  }

  ELEMENTS.forEach(([label, token], i) => add(label, middle + (i - 2) * (compact ? Math.min(74, (center.width - 40) / 5) : 74), center.height - 44, 'footer', 'middle', { token, weight: CHART_WEIGHTS.centerEmphasis }));
  add('M miếu, V vượng, Đ đắc, B bình, H hãm', middle, center.height - 20, 'footer', 'middle', muted);
  return out;
}

/** Điểm chạm của mỗi cung trên viền vùng giữa. */
function innerAnchor(branch: string, cellWidth: number, cellHeight: number): { x: number; y: number } {
  const [column, row] = positions[branch]!;
  const x = [cellWidth, cellWidth * 1.5, cellWidth * 2.5, cellWidth * 3][column]!;
  const y = [cellHeight, cellHeight * 1.5, cellHeight * 2.5, cellHeight * 3][row]!;
  return { x, y };
}

export function buildTraditionalChartLayout(
  views: PalaceView[],
  chart: ChartData,
  school: School,
  measure: TextMeasure,
  options: ChartLayoutOptions = {},
): TraditionalChartLayout {
  const metrics: CellMetrics = options.compact
    ? { width: Math.min(CHART.cellWidth, Math.max(COMPACT_MIN_WIDTH, Math.ceil(Math.max(...views.map(view => compactWidthNeeds(view, measure)))))), padding: COMPACT_PADDING, top: COMPACT_TOP, compact: true }
    : DESKTOP_METRICS;
  const cellWidth = metrics.width;
  const cellHeight = Math.ceil(Math.max(CHART.baseCellHeight, ...views.map(view => cellNeeds(view, measure, metrics).height)));
  const width = cellWidth * 4;
  const height = cellHeight * 4;
  const cells = views.map(view => buildCell(view, options, measure, cellHeight, metrics));
  const center = { x: cellWidth, y: cellHeight, width: cellWidth * 2, height: cellHeight * 2 };
  const grid = Array.from({ length: 16 }, (_, i) => ({ x: (i % 4) * cellWidth, y: Math.floor(i / 4) * cellHeight, width: cellWidth, height: cellHeight }));

  const phiView = options.phiIndex == null ? undefined : views.find(view => view.palace.index === options.phiIndex);
  const metadata = centerTexts(chart, school, center, phiView, metrics.compact);

  const markerLabels: TraditionalChartLayout['markerLabels'] = [];
  for (const marker of chart.voidMarkers ?? []) {
    const a = cells.find(cell => cell.branch === marker.branches[0]);
    const b = cells.find(cell => cell.branch === marker.branches[1]);
    const midpoint = a && b ? sharedEdgeMidpoint(a, b) : null;
    if (midpoint) markerLabels.push({ type: marker.type, ...midpoint, branches: marker.branches.slice(0, 2), vertical: a!.y === b!.y });
  }

  const relationshipLines = (options.relationships ?? []).flatMap(relation => relation.targets
    .filter(target => target.branch !== relation.branch)
    .map(target => {
      const from = innerAnchor(relation.branch, cellWidth, cellHeight);
      const to = innerAnchor(target.branch, cellWidth, cellHeight);
      return { x1: from.x, y1: from.y, x2: to.x, y2: to.y, role: target.role };
    }));

  return {
    width, height, columns: Array(4).fill(cellWidth), rows: Array(4).fill(cellHeight),
    center, cells, grid, metadata, markerLabels, relationshipLines,
    starCount: cells.reduce((sum, cell) => sum + cell.stars.length, 0),
    phiCount: phiView?.phiFlows.length ?? 0,
    fontSizes,
  };
}

export function browserTextMeasure(): TextMeasure {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) throw new Error('Canvas text measurement is unavailable.');
  return (text, role, weight) => {
    const configured = CHART_TYPOGRAPHY[role];
    context.font = `${weight} ${configured.size}px "${configured.family}"`;
    return Math.ceil(context.measureText(text).width * 100) / 100;
  };
}

export function getTextBox(text: ChartText, measure: TextMeasure): { left: number; right: number; top: number; bottom: number } {
  const width = measure(text.suffix ? `${text.text} ${text.suffix}` : text.text, text.role, text.weight);
  const left = text.anchor === 'start' ? text.x : text.anchor === 'end' ? text.x - width : text.x - width / 2;
  return { left, right: left + width, top: text.y - fontSizes[text.role], bottom: text.y + fontSizes[text.role] * 0.24 };
}
