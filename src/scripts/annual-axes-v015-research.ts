/**
 * Khí vận năm V0.15 (nghiên cứu).
 *   npm run research:annual-axes-v015               so với bản đang phát hành
 *   npm run research:annual-axes-v015 -- reference  đo lại mức thường gặp, in JSON
 */
import { getEngine } from "@/lib/ziwei/chart";
import { ANNUAL_AXIS_DOMAINS } from "@/lib/ziwei/analysis/contracts/annual-axes";
import { analyzeAnnualAxes } from "@/lib/ziwei/analysis/modules/annual-axes";
import { analyzeAnnualAxesV15 } from "@/lib/ziwei/analysis/modules/annual-axes/v0.15/analyze";
import { measureReference, randomBirths } from "@/lib/ziwei/analysis/modules/annual-axes/v0.15/reference";

const SCHOOLS = ["nam-phai", "trung-chau"] as const;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const variance = (xs: number[]) => { const m = mean(xs); return mean(xs.map((x) => (x - m) ** 2)); };
const quantile = (xs: number[], p: number) => [...xs].sort((a, b) => a - b)[Math.floor(p * (xs.length - 1))]!;
const share = (xs: number[], keep: (x: number) => boolean) => `${Math.round((100 * xs.filter(keep).length) / xs.length)}%`;
const correlation = (xs: number[], ys: number[]) => {
  const [mx, my] = [mean(xs), mean(ys)];
  return mean(xs.map((x, i) => (x - mx) * (ys[i]! - my))) / Math.sqrt(variance(xs) * variance(ys));
};
const describe = (xs: number[]) => ({
  "p5/50/95": [0.05, 0.5, 0.95].map((p) => quantile(xs, p).toFixed(0)).join("/"),
  "40–60": share(xs, (x) => x >= 40 && x < 60),
  "≥75": share(xs, (x) => x >= 75),
  "<25": share(xs, (x) => x < 25),
});

if (process.argv[2] === "reference") {
  const births = randomBirths(1000, 20261224);
  console.log(JSON.stringify(Object.fromEntries(SCHOOLS.map((school) => {
    const charts = births.map((birth) => getEngine(school)!.calculate(birth));
    return [school, measureReference(charts, school)];
  })), null, 2));
} else {
  const births = randomBirths(600, 77);
  for (const school of SCHOOLS) {
    const live: number[] = [];
    const next: number[] = [];
    const perChart: number[][] = [];
    let withMain = 0;
    for (const birth of births) {
      const chart = getEngine(school)!.calculate(birth);
      const old = analyzeAnnualAxes(chart, { school }).axes;
      const { axes } = analyzeAnnualAxesV15(chart, school);
      const row: number[] = [];
      for (const domain of ANNUAL_AXIS_DOMAINS) {
        const axis = axes[domain];
        const before = old[domain].score;
        if (axis.score === null || axis.layers === null || before === null) continue;
        live.push(before);
        next.push(axis.score);
        row.push(axis.score);
        const own = Object.values(axis.layers).every(({ parts }) =>
          parts.every(({ reading }) => reading.facts.some((fact) => fact.main && fact.role === "self")));
        if (own) withMain++;
      }
      if (row.length === ANNUAL_AXIS_DOMAINS.length) perChart.push(row);
    }
    console.log(`\n${school}: ${next.length} trục; mọi lớp có chính tinh: ${Math.round((100 * withMain) / next.length)}%; `
      + `tương quan cũ và mới ${correlation(live, next).toFixed(2)}`);
    console.table({ "đang dùng": describe(live), "V0.15": describe(next) });
    console.log(`khoảng cách trục cao nhất và thấp nhất trong một lá số, trung vị: ${quantile(perChart.map((r) => Math.max(...r) - Math.min(...r)), 0.5).toFixed(0)} điểm; `
      + `chênh giữa các trục chiếm ${Math.round((100 * mean(perChart.map(variance))) / variance(perChart.flat()))}% biến động`);
  }
}
