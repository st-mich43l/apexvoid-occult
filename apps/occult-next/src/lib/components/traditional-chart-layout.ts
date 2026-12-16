import type { ChartData, School } from '@/types/chart';
import type { PalaceView, StarView } from '../adapters/chart';
import { compactBrightness, projectPalaceStars } from './palace-presentation';

export type ChartTextRole = 'header' | 'palace' | 'major' | 'minor' | 'annotation' | 'footer' | 'center' | 'cjk';
export type TextMeasure = (text: string, role: ChartTextRole, weight: number) => number;

export interface ChartText {
  text: string;
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  role: ChartTextRole;
  weight: number;
  token?: string | null;
  identity?: string;
  title?: string;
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
  markerLabels: Array<{ type: string; x: number; y: number; branches: string[] }>;
  relationshipLines: Array<{ x1: number; y1: number; x2: number; y2: number; role: string }>;
  starCount: number;
  phiCount: number;
  fontSizes: Record<ChartTextRole, number>;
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
  header: 11.5, palace: 14, major: 15, minor: 12.5, annotation: 10.5, footer: 11.5, center: 12, cjk: 11.5,
};
const leading: Record<ChartTextRole, number> = {
  header: 15, palace: 17, major: 18, minor: 15, annotation: 13, footer: 15, center: 17, cjk: 14,
};
const padding = 9;
const sideGap = 12;

function starLabel(star: StarView): string {
  return `${star.fact.name}${star.brightness ? ` (${compactBrightness(star.brightness)})` : ''}${star.fact.source?.endsWith('-mutagen') ? ' · Hóa' : ''}`;
}

function starIdentity(star: StarView): string {
  return `${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}`;
}

function temporalLabels(view: PalaceView): string[] {
  const palace = view.palace;
  return [
    palace.isSmallLimitPalace ? 'Tiểu Hạn' : '',
    palace.isTaiTuePalace ? 'Lưu Thái Tuế' : '',
    palace.isLuuNienDaiVan ? 'Lưu niên Đại Vận' : '',
    palace.majorPalaceName ? `Đại Vận: ${palace.majorPalaceName}` : '',
    palace.annualPalaceName ? `Lưu niên: ${palace.annualPalaceName}` : '',
  ].filter(Boolean);
}

function phiLabel(flow: PalaceView['phiFlows'][number]): string {
  return `Hóa ${flow.mutagen} · ${flow.starName} → ${flow.self ? 'Tự hóa' : flow.target?.name ?? 'Chưa có đích'}`;
}

function wrapLine(text: string, maxWidth: number, role: ChartTextRole, measure: TextMeasure): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && lineWidth(candidate, role, 400, measure) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [text];
}

function metadataRows(chart: ChartData, school: School): Array<[string, string]> {
  return [
    ['Trường phái', school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'],
    ['Dương lịch', `${chart.solar.day}/${chart.solar.month}/${chart.solar.year}`],
    ['Âm lịch', `${chart.lunar.day}/${chart.lunar.month}/${chart.lunar.year}${chart.lunar.leap ? ' (nhuận)' : ''}`],
    ['Năm sinh', `${chart.yearStem} ${chart.yearBranch}`],
    ['Tháng sinh', `${chart.birthMonthStem} ${chart.birthMonthBranch}`],
    ['Ngày sinh', `${chart.birthDayStem} ${chart.birthDayBranch}`],
    ['Giờ sinh', `${chart.birthHourStem} ${chart.birthHourBranch}`],
    ['Mệnh · Cục', `${chart.menhElement} · ${chart.cuc.name}`],
    ['Âm Dương · chiều', `${chart.yearPolarity} · ${chart.direction}`],
    ['Mệnh–Cục', chart.cucMenhRelation.label],
    ['Năm xem · tuổi', `${chart.annualYear} · ${chart.nominalAge} tuổi`],
  ];
}

function lineWidth(text: string, role: ChartTextRole, weight: number, measure: TextMeasure): number {
  return Math.ceil(measure(text, role, weight) * 100) / 100;
}

function buildCell(
  view: PalaceView,
  x: number,
  y: number,
  width: number,
  height: number,
  showAnnual: boolean,
  showPhi: boolean,
  measure: TextMeasure,
): TraditionalCell {
  const groups = projectPalaceStars(view.stars, { showAnnual });
  const [column, row] = positions[view.palace.branch]!;
  const centerX = width / 2;
  const texts: ChartText[] = [];
  const starRects: TraditionalCell['stars'] = [];
  let cursor = padding;
  const add = (text: string, xPos: number, yPos: number, anchor: ChartText['anchor'], role: ChartTextRole, weight = 400, token?: string | null, identity?: string, title?: string) => {
    texts.push({ text, x: xPos, y: yPos, anchor, role, weight, token, identity, title });
  };

  cursor += fontSizes.header;
  add(`${view.palace.stem ?? ''} ${view.palace.branch}`.trim(), padding, cursor, 'start', 'header', 600);
  add(view.branchHan, padding, cursor + leading.cjk, 'start', 'cjk', 400);
  add(`${view.palace.name}${view.palace.isThan ? ' · THÂN' : ''}`, centerX, cursor, 'middle', 'palace', 700);
  if (view.palace.majorFortune) add(String(view.palace.majorFortune.start), width - padding, cursor, 'end', 'header', 600);
  cursor += leading.cjk + 3;

  const tags = temporalLabels(view).flatMap(tag => wrapLine(tag, width - padding * 2, 'annotation', measure));
  for (const tag of tags) {
    cursor += leading.annotation;
    add(tag, centerX, cursor, 'middle', 'annotation');
  }
  if (tags.length) cursor += 2;

  if (groups.major.length) {
    for (const star of groups.major) {
      const text = starLabel(star);
      cursor += leading.major;
      add(text, centerX, cursor, 'middle', 'major', 700, star.token, starIdentity(star), text);
      const measured = lineWidth(text, 'major', 700, measure);
      starRects.push({ identity: starIdentity(star), text, x: centerX - measured / 2, y: cursor - fontSizes.major, width: measured, height: fontSizes.major * 1.3 });
    }
  } else {
    cursor += leading.major;
    add('Vô Chính Diệu', centerX, cursor, 'middle', 'major', 600);
  }

  const minorStart = cursor + 2;
  const minorSets = [groups.benefic, groups.malefic];
  const minorMax = Math.max(groups.benefic.length, groups.malefic.length);
  for (let i = 0; i < minorMax; i += 1) {
    for (let side = 0; side < 2; side += 1) {
      const star = minorSets[side]![i];
      if (!star) continue;
      const text = starLabel(star);
      const top = minorStart + i * leading.minor;
      const anchor = side === 0 ? 'start' : 'end';
      const starX = side === 0 ? padding : width - padding;
      add(text, starX, top + fontSizes.minor, anchor, 'minor', star.tier === 1 ? 600 : 400, star.token, starIdentity(star), text);
      const measured = lineWidth(text, 'minor', star.tier === 1 ? 600 : 400, measure);
      starRects.push({ identity: starIdentity(star), text, x: side === 0 ? padding : width - padding - measured, y: top, width: measured, height: fontSizes.minor * 1.2 });
    }
  }
  cursor = minorStart + minorMax * leading.minor;

  if (showPhi) {
    for (const flow of view.phiFlows) {
      const fullText = phiLabel(flow);
      const identity = `phi|${view.palace.index}|${flow.mutagen}|${flow.starName}|${flow.target?.index ?? 'none'}`;
      for (const text of wrapLine(fullText, width - padding * 2, 'annotation', measure)) {
        cursor += leading.annotation;
        add(text, centerX, cursor, 'middle', 'annotation', 400, null, identity, fullText);
      }
    }
  }

  const footerY = height - padding;
  const majorLabel = view.palace.majorPalaceName ?? (view.palace.majorFortune ? view.palace.name : '');
  const leftFooter = [majorLabel ? `ĐV ${majorLabel}` : '', view.palace.annualPalaceName ? `LN ${view.palace.annualPalaceName}` : ''].filter(Boolean).join(' · ');
  const centerFooter = view.palace.changSheng ?? '';
  const months = view.palace.flowMonths?.map(item => `Th.${item.month}`).join(' · ') ?? '';
  const centerFooterWidth = lineWidth(centerFooter, 'footer', 600, measure);
  const leftFooterMaxWidth = Math.max(1, centerX - padding - centerFooterWidth / 2 - 5);
  const leftFooterLines = wrapLine(leftFooter, leftFooterMaxWidth, 'footer', measure);
  leftFooterLines.forEach((line, index) => add(line, padding, footerY - (leftFooterLines.length - index - 1) * leading.footer, 'start', 'footer'));
  add(centerFooter, centerX, footerY, 'middle', 'footer', 600);
  add(months, width - padding, footerY, 'end', 'footer');

  return { index: view.palace.index, branch: view.palace.branch, name: view.palace.name, x, y, width, height, texts, stars: starRects };
}

/** Content-sized traditional 4×4 chart geometry. Measurements come from the loaded browser font. */
export function buildTraditionalChartLayout(
  views: PalaceView[],
  chart: ChartData,
  school: School,
  measure: TextMeasure,
  options: { showAnnual?: boolean; showPhi?: boolean; relationships?: Array<{ branch: string; targets: Array<{ branch: string; role: string }> }> } = {},
): TraditionalChartLayout {
  const showAnnual = options.showAnnual ?? true;
  const showPhi = options.showPhi ?? true;
  const byBranch = new Map(views.map(view => [view.palace.branch, view]));
  const projected = views.map(view => ({ view, groups: projectPalaceStars(view.stars, { showAnnual }) }));
  let centerWidth = 0;
  const rowHeights = [220, 220, 220, 220];
  const columnWidths = [140, 140, 140, 140];

  for (const { view, groups } of projected) {
    const texts = [
      ...groups.major.map(star => ({ text: starLabel(star), role: 'major' as const, weight: 700 })),
      ...groups.benefic.map(star => ({ text: starLabel(star), role: 'minor' as const, weight: star.tier === 1 ? 600 : 400 })),
      ...groups.malefic.map(star => ({ text: starLabel(star), role: 'minor' as const, weight: star.tier === 1 ? 600 : 400 })),
    ];
    const maxSide = Math.max(38, ...groups.benefic.map(star => lineWidth(starLabel(star), 'minor', star.tier === 1 ? 600 : 400, measure)), ...groups.malefic.map(star => lineWidth(starLabel(star), 'minor', star.tier === 1 ? 600 : 400, measure)));
    const headerWidth = Math.max(
      lineWidth(view.palace.name, 'palace', 700, measure) + 36,
      lineWidth(`${view.palace.stem ?? ''} ${view.palace.branch}`, 'header', 600, measure) + 18,
      lineWidth(view.branchHan, 'cjk', 400, measure) + 18,
    );
    const majorLabel = view.palace.majorPalaceName ?? (view.palace.majorFortune ? view.palace.name : '');
    const footerLeft = [majorLabel ? `ĐV ${majorLabel}` : '', view.palace.annualPalaceName ? `LN ${view.palace.annualPalaceName}` : ''].filter(Boolean).join(' · ');
    const footerCenter = view.palace.changSheng ?? '';
    const footerRight = view.palace.flowMonths?.map(item => `Th.${item.month}`).join(' · ') ?? '';
    const centerFooterWidth = lineWidth(footerCenter, 'footer', 600, measure);
    const rightFooterWidth = lineWidth(footerRight, 'footer', 400, measure);
    const leftFooterWidth = lineWidth(footerLeft, 'footer', 400, measure);
    const footerWidth = Math.max(leftFooterWidth + centerFooterWidth + rightFooterWidth, centerFooterWidth + rightFooterWidth * 2) + padding * 2 + 10;
    const width = Math.max(maxSide * 2 + sideGap + padding * 2, headerWidth, footerWidth, ...texts.map(item => lineWidth(item.text, item.role, item.weight, measure) + 20));
    if (positions[view.palace.branch]) {
      const [col, row] = positions[view.palace.branch]!;
      columnWidths[col] = Math.max(columnWidths[col]!, Math.ceil(width));
      const tags = temporalLabels(view).reduce((sum, tag) => sum + wrapLine(tag, width - padding * 2, 'annotation', measure).length, 0);
      const phiRows = showPhi ? view.phiFlows.reduce((sum, flow) => sum + wrapLine(phiLabel(flow), width - padding * 2, 'annotation', measure).length, 0) : 0;
      const maxMinorRows = Math.max(groups.benefic.length, groups.malefic.length);
      const contentHeight = padding * 2 + fontSizes.header + leading.cjk + 3 + tags * leading.annotation + (tags ? 2 : 0) + Math.max(1, groups.major.length) * leading.major + 2 + maxMinorRows * leading.minor + phiRows * leading.annotation + leading.footer + 8;
      rowHeights[row] = Math.max(rowHeights[row]!, Math.ceil(contentHeight));
    }
  }
  const metadata = metadataRows(chart, school);
  centerWidth = Math.max(columnWidths[1]! + columnWidths[2]!, 300, ...metadata.map(([label, value]) => lineWidth(`${label}  ${value}`, 'center', 400, measure) + 40));
  const centerPerCol = Math.ceil(centerWidth / 2);
  columnWidths[1] = Math.max(columnWidths[1]!, centerPerCol);
  columnWidths[2] = Math.max(columnWidths[2]!, centerPerCol);
  const horizontalBreathingRoom = Math.ceil(fontSizes.minor * 0.75);
  for (let column = 0; column < columnWidths.length; column += 1) columnWidths[column] += horizontalBreathingRoom;

  const footerLinesByRow = [1, 1, 1, 1];
  for (const view of views) {
    const [column, row] = positions[view.palace.branch]!;
    const cellWidth = columnWidths[column]!;
    const centerFooterWidth = lineWidth(view.palace.changSheng ?? '', 'footer', 600, measure);
    const majorLabel = view.palace.majorPalaceName ?? (view.palace.majorFortune ? view.palace.name : '');
    const leftFooter = [majorLabel ? `ĐV ${majorLabel}` : '', view.palace.annualPalaceName ? `LN ${view.palace.annualPalaceName}` : ''].filter(Boolean).join(' · ');
    const leftFooterMaxWidth = Math.max(1, cellWidth / 2 - padding - centerFooterWidth / 2 - 5);
    footerLinesByRow[row] = Math.max(footerLinesByRow[row]!, wrapLine(leftFooter, leftFooterMaxWidth, 'footer', measure).length);
  }
  for (let row = 0; row < rowHeights.length; row += 1) rowHeights[row] += (footerLinesByRow[row]! - 1) * leading.footer;

  const width = columnWidths.reduce((sum, value) => sum + value, 0);
  const height = rowHeights.reduce((sum, value) => sum + value, 0);
  const xOffsets = columnWidths.map((_, index) => columnWidths.slice(0, index).reduce((sum, value) => sum + value, 0));
  const yOffsets = rowHeights.map((_, index) => rowHeights.slice(0, index).reduce((sum, value) => sum + value, 0));
  const grid = Array.from({ length: 16 }, (_, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    return { x: xOffsets[col]!, y: yOffsets[row]!, width: columnWidths[col]!, height: rowHeights[row]! };
  });
  const center = { x: xOffsets[1]!, y: yOffsets[1]!, width: columnWidths[1]! + columnWidths[2]!, height: rowHeights[1]! + rowHeights[2]! };
  const cells = views.map(view => {
    const [col, row] = positions[view.palace.branch]!;
    return buildCell(view, xOffsets[col]!, yOffsets[row]!, columnWidths[col]!, rowHeights[row]!, showAnnual, showPhi, measure);
  });

  const centerMetadata: ChartText[] = [];
  const centerCx = center.x + center.width / 2;
  centerMetadata.push({ text: 'LÁ SỐ TỬ VI', x: centerCx, y: center.y + 27, anchor: 'middle', role: 'center', weight: 700 });
  centerMetadata.push({ text: school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu', x: centerCx, y: center.y + 47, anchor: 'middle', role: 'annotation', weight: 500 });
  const rowHeight = Math.min(22, (center.height - 90) / metadata.length);
  const labelX = center.x + 18;
  const valueX = center.x + Math.min(center.width * 0.39, Math.max(125, lineWidth('Âm Dương · chiều', 'center', 600, measure) + 22));
  metadata.forEach(([label, value], index) => {
    const y = center.y + 75 + index * rowHeight;
    centerMetadata.push({ text: label, x: labelX, y, anchor: 'start', role: 'center', weight: 600 });
    centerMetadata.push({ text: value, x: valueX, y, anchor: 'start', role: 'center', weight: 400 });
  });

  const markerLabels: TraditionalChartLayout['markerLabels'] = [];
  for (const marker of chart.voidMarkers ?? []) {
    const a = cells.find(cell => cell.branch === marker.branches[0])!;
    const b = cells.find(cell => cell.branch === marker.branches[1])!;
    if (!a || !b) continue;
    const midpoint = sharedEdgeMidpoint(a, b);
    if (!midpoint) continue;
    markerLabels.push({ type: marker.type, ...midpoint, branches: marker.branches.slice(0, 2) });
  }

  const relationshipLines: TraditionalChartLayout['relationshipLines'] = [];
  for (const relation of options.relationships ?? []) {
    const source = cells.find(cell => cell.branch === relation.branch);
    if (!source) continue;
    for (const target of relation.targets) {
      const destination = cells.find(cell => cell.branch === target.branch);
      if (!destination || destination.branch === source.branch) continue;
      relationshipLines.push({ x1: source.x + source.width / 2, y1: source.y + source.height / 2, x2: destination.x + destination.width / 2, y2: destination.y + destination.height / 2, role: target.role });
    }
  }

  const starCount = projected.reduce((sum, item) => sum + item.groups.allVisible.length, 0);
  const phiCount = showPhi ? views.reduce((sum, view) => sum + view.phiFlows.length, 0) : 0;
  return { width, height, columns: columnWidths, rows: rowHeights, center, cells, grid, metadata: centerMetadata, markerLabels, relationshipLines, starCount, phiCount, fontSizes };
}

export function browserTextMeasure(): TextMeasure {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas text measurement is unavailable.');
  return (text, role, weight) => {
    context.font = role === 'cjk'
      ? `${weight} ${fontSizes[role]}px "Noto Serif TC", serif`
      : `${weight} ${fontSizes[role]}px "Roboto Condensed Variable", "Be Vietnam Pro", sans-serif`;
    return context.measureText(text).width;
  };
}

export function getTextBox(text: ChartText, measure: TextMeasure): { left: number; right: number; top: number; bottom: number } {
  const width = lineWidth(text.text, text.role, text.weight, measure);
  return {
    left: text.anchor === 'start' ? text.x : text.anchor === 'end' ? text.x - width : text.x - width / 2,
    right: text.anchor === 'start' ? text.x + width : text.anchor === 'end' ? text.x : text.x + width / 2,
    top: text.y - fontSizes[text.role],
    bottom: text.y + fontSizes[text.role] * 0.24,
  };
}
