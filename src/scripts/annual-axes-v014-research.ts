/**
 * So V0.14 (thêm câu luận chính tinh) với V0.12 trên lá số ngẫu nhiên có hạt giống cố định.
 *   npm run research:annual-axes-v014
 */
import { calculate } from "@/lib/ziwei/engine-nam-phai";
import { ANNUAL_AXIS_DOMAINS } from "@/lib/ziwei/analysis/contracts/annual-axes";
import { analyzeAnnualAxesNamPhaiV12 } from "@/lib/ziwei/analysis/modules/annual-axes/v0.12";
import { analyzeAnnualAxesNamPhaiV14 } from "@/lib/ziwei/analysis/modules/annual-axes/v0.14/analyze";

const HOURS = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const YEARS = Array.from({ length: 12 }, (_, i) => 2020 + i);
const CHARTS = 300;

let seed = 2026;
const random = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = (n: number) => Math.floor(random() * n);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const variance = (xs: number[]) => { const m = mean(xs); return mean(xs.map((x) => (x - m) ** 2)); };
const quantile = (xs: number[], p: number) => [...xs].sort((a, b) => a - b)[Math.floor(p * (xs.length - 1))]!;

const births = Array.from({ length: CHARTS }, () => ({
  solarDate: `${1 + pick(28)}/${1 + pick(12)}/${1950 + pick(50)}`,
  birthHour: HOURS[pick(12)]!,
  gender: random() < 0.5 ? ("male" as const) : ("female" as const),
  timezone: "7",
  flowBase: "luu-nien" as const,
}));

const table: Record<string, Record<string, string>> = {};
const covered: number[] = [];
const scores = births.map((birth) =>
  YEARS.map((year) => {
    const chart = calculate({ ...birth, annualYear: String(year) });
    const v12 = analyzeAnnualAxesNamPhaiV12(chart).axes;
    const v14 = analyzeAnnualAxesNamPhaiV14(chart).axes;
    return ANNUAL_AXIS_DOMAINS.map((domain) => {
      covered.push(v14[domain].readings.some(({ points }) => points !== null) ? 1 : 0);
      return {
        v12: v12[domain].finalScore ?? 50, v14: v14[domain].score ?? 50,
        band: v12[domain].band === v14[domain].band ? 0 : 1,
      };
    });
  }),
);
ANNUAL_AXIS_DOMAINS.forEach((domain, axis) => {
  const row: Record<string, string> = {};
  for (const key of ["v12", "v14"] as const) {
    const byPerson = scores.map((years) => years.map((axes) => axes[axis]![key]));
    const all = byPerson.flat();
    row[`${key} p5/50/95`] = [0.05, 0.5, 0.95].map((p) => quantile(all, p).toFixed(0)).join("/");
    row[`${key} do năm`] = `${Math.round((100 * mean(byPerson.map(variance))) / variance(all))}%`;
  }
  const cells = scores.flatMap((years) => years.map((axes) => axes[axis]!));
  row["đổi nhãn"] = `${Math.round(100 * mean(cells.map((cell) => cell.band)))}%`;
  row["lệch p50/p95"] = [0.5, 0.95].map((p) => quantile(cells.map((c) => Math.abs(c.v14 - c.v12)), p).toFixed(1)).join("/");
  table[domain] = row;
});
console.log(`${CHARTS} lá số × ${YEARS.length} năm; có câu luận chính tinh: ${Math.round(100 * mean(covered))}% số trục`);
console.table(table);
