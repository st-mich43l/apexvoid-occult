/** In mọi điểm lệch giữa lõi tính toán và fixture độc lập: npm run verify:core-reference */
import {
  OPEN_STARS, VARIANT_STARS, compareBazi, compareLunarCalendar, compareZiwei,
} from "../src/lib/reference/core-reference";

for (const timeZone of [7, 8] as const) {
  const { days, runs } = compareLunarCalendar(timeZone);
  const wrong = runs.reduce((sum, run) => sum + run.days, 0);
  console.log(`\nÂm lịch UTC+${timeZone}, 1900–2100: lệch ${wrong}/${days} ngày, ${runs.length} đợt`);
  for (const run of runs) {
    console.log(`  ${run.date}  engine ${run.actual}  đối chứng ${run.expected}  (${run.days} ngày, Sóc cách nửa đêm ${run.midnightSeconds}s)`);
  }
}
for (const school of ["nam-phai", "trung-chau"] as const) {
  const result = compareZiwei(school);
  console.log(`\nTử Vi ${school}: so ${result.compared} lá, loại ${result.lunarMismatches} lá lệch âm lịch, Đại Vận lệch ${result.fortuneMismatches}`);
  for (const [name, count] of Object.entries(result.stars).sort((a, b) => b[1] - a[1])) {
    const status = OPEN_STARS[school].includes(name) ? "CÒN MỞ" : VARIANT_STARS[school].includes(name) ? "dị bản" : "MỚI";
    console.log(`  ${name}: ${((100 * count) / result.compared).toFixed(1)}%  [${status}]`);
  }
}
console.log("\nBát Tự:", compareBazi());
