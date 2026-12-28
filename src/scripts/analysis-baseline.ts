/**
 * Phân bố điểm và nhãn của bốn mô-đun đã phát hành, trên lá số ngẫu nhiên cố định.
 * Chạy lại sau mỗi lần đổi luật an sao, độ sáng hoặc công thức điểm, rồi cập nhật
 * docs/architecture/analysis-baseline.md.
 *
 *   npm run research:analysis-baseline [-- số lá mỗi phái]
 */
import { getEngine } from "@/lib/ziwei/chart";
import { analyzeAnnualAxes } from "@/lib/ziwei/analysis/modules/annual-axes";
import { analyzeMajorFortuneTimeline } from "@/lib/ziwei/analysis/modules/major-fortune/timeline";
import { analyzeMonthlyFlow } from "@/lib/ziwei/analysis/modules/monthly-flow/production";
import { analyzeAllPalaces } from "@/lib/ziwei/analysis/modules/palace-overview/analyze-all-palaces";
import type { BirthInput, School } from "@/types/chart";

const HOURS = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const COUNT = Number(process.argv[2] ?? 1500);

let seed = 20261228;
const next = (n: number) => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return Math.floor((seed / 2 ** 32) * n);
};
const two = (n: number) => String(n).padStart(2, "0");

const table = new Map<string, { scores: number[]; bands: Map<string, number> }>();
function add(key: string, score: number | null | undefined, band: string | null | undefined): void {
  const row = table.get(key) ?? { scores: [], bands: new Map<string, number>() };
  table.set(key, row);
  if (score != null) row.scores.push(score);
  const name = band ?? "unavailable";
  row.bands.set(name, (row.bands.get(name) ?? 0) + 1);
}

let silentDecade = 0;
let annualScored = 0;
for (let i = 0; i < COUNT; i++) {
  const input: BirthInput = {
    solarDate: `${1950 + next(70)}-${two(1 + next(12))}-${two(1 + next(28))}`,
    birthHour: HOURS[next(12)]!, gender: next(2) ? "male" : "female", timezone: "7",
    annualYear: String(2020 + next(12)), flowBase: "luu-nien",
  };
  for (const school of ["nam-phai", "trung-chau"] as School[]) {
    const chart = getEngine(school)!.calculate(input);
    for (const palace of analyzeAllPalaces(chart, { school }).results) add(`12 cung, ${school}`, palace.score, palace.band);
    const annual = analyzeAnnualAxes(chart, { school });
    for (const axis of Object.values(annual.axes)) {
      add(`Năm, ${school}`, axis.score, axis.band);
      if (axis.engine !== "v0.12" || axis.score === null) continue;
      annualScored++;
      const { decade } = axis.v10Trace;
      if (decade.availability !== "unavailable" && decade.supportMass + decade.pressureMass === 0) silentDecade++;
    }
    for (const point of analyzeMajorFortuneTimeline(chart, { school }).points) add(`Đại Vận, ${school}`, point.totalScore, point.band);
    for (const month of analyzeMonthlyFlow(chart, { school, annualAxesResult: annual }).monthSummaries) add(`Tháng, ${school}`, month.score, month.band);
  }
}

console.log(`${COUNT} lá mỗi phái\n\n| Mô-đun | Số điểm | p10 / p50 / p90 | Nhãn |\n| --- | --- | --- | --- |`);
for (const [key, { scores, bands }] of table) {
  scores.sort((a, b) => a - b);
  const at = (p: number) => scores[Math.round(p * (scores.length - 1))]!.toFixed(1);
  const total = [...bands.values()].reduce((a, b) => a + b, 0);
  const labels = [...bands].sort((a, b) => b[1] - a[1]).map(([band, n]) => `${band} ${((100 * n) / total).toFixed(1)}%`).join(", ");
  console.log(`| ${key} | ${scores.length} | ${at(0.1)} / ${at(0.5)} / ${at(0.9)} | ${labels} |`);
}
console.log(`\nĐại Vận không góp gì vào ${((100 * silentDecade) / annualScored).toFixed(1)}% điểm năm Nam Phái.`);
