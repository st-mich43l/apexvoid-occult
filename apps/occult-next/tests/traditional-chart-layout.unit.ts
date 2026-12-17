import { describe, expect, it } from 'vitest';
import { chartView, makeChart } from '../src/lib/adapters/chart';
import { getTextBox, buildTraditionalChartLayout, sharedEdgeMidpoint } from '../src/lib/components/traditional-chart-layout';
import type { ChartTextRole } from '../src/lib/components/traditional-chart-layout';
import type { BirthInput, School } from '@/types/chart';

const input: BirthInput = { solarDate: '1991-09-21', birthHour: 'Dậu', gender: 'female', timezone: '7', annualYear: '2026', flowBase: 'luu-nien' };
const measure = (text: string, role: ChartTextRole) => text.length * (role === 'cjk' ? 11.5 : role === 'major' ? 8.1 : role === 'minor' ? 6.6 : 6.2);

describe('traditional chart layout geometry', () => {
  it('places a marker at the midpoint of a shared edge on every side', () => {
    const cell = { x: 10, y: 20, width: 100, height: 80 };
    const neighbors = [
      { x: 110, y: 20, width: 70, height: 80, midpoint: { x: 110, y: 60 } },
      { x: -60, y: 20, width: 70, height: 80, midpoint: { x: 10, y: 60 } },
      { x: 10, y: 100, width: 100, height: 50, midpoint: { x: 60, y: 100 } },
      { x: 10, y: -30, width: 100, height: 50, midpoint: { x: 60, y: 20 } },
    ];
    for (const { midpoint, ...neighbor } of neighbors) {
      expect(sharedEdgeMidpoint(cell, neighbor)).toEqual(midpoint);
    }
    expect(sharedEdgeMidpoint(cell, { x: 110, y: 100, width: 70, height: 50 })).toBeNull();
  });

  it('anchors generated Tuần and Triệt labels to the actual common edge of their palaces', () => {
    for (const school of ['nam-phai', 'trung-chau'] as School[]) {
      const chart = makeChart(input, school);
      const layout = buildTraditionalChartLayout(chartView(chart, school), chart, school, measure);
      for (const marker of layout.markerLabels) {
        const [branchA, branchB] = marker.branches;
        const a = layout.cells.find(cell => cell.branch === branchA)!;
        const b = layout.cells.find(cell => cell.branch === branchB)!;
        expect({ x: marker.x, y: marker.y }).toEqual(sharedEdgeMidpoint(a, b));
      }
      expect(layout.markerLabels.map(marker => marker.type)).toEqual(expect.arrayContaining(['Tuần', 'Triệt']));
    }
  });

  it('keeps all rendered text boxes separate within every palace', () => {
    for (const school of ['nam-phai', 'trung-chau'] as School[]) {
      const chart = makeChart(input, school);
      const layout = buildTraditionalChartLayout(chartView(chart, school), chart, school, measure);
      for (const cell of layout.cells) {
        const fontSize: Record<ChartTextRole, number> = { header: 11.5, palace: 14, major: 15, minor: 12.5, annotation: 10.5, footer: 11.5, center: 12, cjk: 11.5 };
        const boxes = cell.texts.map(text => {
          const horizontal = getTextBox(text, measure);
          const size = fontSize[text.role];
          return { text, box: { ...horizontal, top: text.y - size * 0.8, bottom: text.y + size * 0.2 } };
        });
        for (let first = 0; first < boxes.length; first += 1) {
          for (let second = first + 1; second < boxes.length; second += 1) {
            const a = boxes[first]!;
            const b = boxes[second]!;
            const overlaps = a.box.left < b.box.right && b.box.left < a.box.right && a.box.top < b.box.bottom && b.box.top < a.box.bottom;
            expect(overlaps, `${school} ${cell.branch}: “${a.text.text}” ${JSON.stringify(a.box)} overlaps “${b.text.text}” ${JSON.stringify(b.box)}`).toBe(false);
          }
        }
      }
    }
  });
});
