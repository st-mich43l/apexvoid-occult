/**
 * Đối chiếu lõi tính toán với fixture độc lập (scripts/core-reference/).
 * Chỉ dùng cho test và báo cáo — không phải mã runtime.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { generateBaziChart } from "@/lib/bazi/bazi-engine";
import { getHiddenStems } from "@/lib/bazi/hidden-stems";
import { solarToLunar } from "@/lib/calendar/lunar-vn";
import { BRANCHES, STEMS, type Pillar } from "@/lib/calendar/sexagenary";
import { calculate as calculateNamPhai } from "@/lib/ziwei/engine-nam-phai";
import { calculate as calculateTrungChau } from "@/lib/ziwei/engine-trung-chau";
import type { School } from "@/types/chart";

type LunarRow = [jdn: number, month: number, year: number, leap: number, midnightSeconds: number];
interface ZiweiCase {
  solarDate: string;
  birthHour: string;
  gender: "male" | "female";
  lunar: [day: number, month: number, year: number];
  stars: Record<string, string>;
  fortunes: Record<string, number>;
}
interface BaziCase {
  wall: [number, number, number, number, number];
  pillars: [string, string, string, string];
  conception: string;
  lifePalace: string;
}

const DAY = 86_400_000;
const read = <T>(file: string): T =>
  JSON.parse(readFileSync(resolve(process.cwd(), "scripts/core-reference", file), "utf8")) as T;
const loadLunar = () => read<Record<"7" | "8", LunarRow[]>>("lunar-months.json");
const loadCharts = () =>
  read<Record<School, ZiweiCase[]> & { bazi: BaziCase[]; hiddenStems: Record<string, string[]> }>("charts.json");

export interface LunarMismatchRun {
  /** Ngày dương đầu tiên bị lệch trong tháng âm đó. */
  date: string;
  days: number;
  actual: string;
  expected: string;
  /** Điểm Sóc gần ngày lệch nhất cách nửa đêm bao nhiêu giây. */
  midnightSeconds: number;
}

/** So từng ngày 1900–2100. */
export function compareLunarCalendar(timeZone: 7 | 8): { days: number; runs: LunarMismatchRun[] } {
  const rows = loadLunar()[`${timeZone}`];
  const runs: LunarMismatchRun[] = [];
  const last = 2440588 + Date.UTC(2100, 11, 31) / DAY;
  let days = 0;
  let previous = "";
  let index = 0;
  for (let jdn = 2440588 + Date.UTC(1900, 0, 1) / DAY; jdn <= last; jdn++) {
    while ((rows[index + 1]?.[0] ?? Infinity) <= jdn) index++;
    const [start, month, year, leap, midnight] = rows[index]!;
    const civil = new Date((jdn - 2440588) * DAY);
    const actual = solarToLunar(civil.getUTCDate(), civil.getUTCMonth() + 1, civil.getUTCFullYear(), timeZone);
    days++;
    const show = (d: number, m: number, y: number, l: number) => `${d}/${m}${l ? "N" : ""}/${y}`;
    const expectedText = show(jdn - start + 1, month, year, leap);
    const actualText = show(actual.day, actual.month, actual.year, actual.leap);
    if (actualText === expectedText) {
      previous = "";
      continue;
    }
    const key = String(index);
    if (key === previous) {
      runs.at(-1)!.days++;
      continue;
    }
    previous = key;
    const next = rows[index + 1];
    const nearNext = next && next[0] - jdn < jdn - start;
    runs.push({
      date: civil.toISOString().slice(0, 10),
      days: 1,
      actual: actualText,
      expected: expectedText,
      midnightSeconds: nearNext ? next[4] : midnight,
    });
  }
  return { days, runs };
}

export interface ZiweiComparison {
  compared: number;
  /** Ca bị loại vì âm lịch của engine khác nguồn đối chứng. */
  lunarMismatches: number;
  fortuneMismatches: number;
  /** Tên sao → số lá lệch. */
  stars: Record<string, number>;
}

export function compareZiwei(school: School): ZiweiComparison {
  const calculate = school === "nam-phai" ? calculateNamPhai : calculateTrungChau;
  const result: ZiweiComparison = { compared: 0, lunarMismatches: 0, fortuneMismatches: 0, stars: {} };
  for (const item of loadCharts()[school]) {
    const chart = calculate({
      solarDate: item.solarDate, birthHour: item.birthHour, gender: item.gender,
      timezone: "8", annualYear: "2026", flowBase: "luu-nien",
    });
    const { day, month, year, leap } = chart.lunar;
    if (leap || [day, month, year].join() !== item.lunar.join()) {
      result.lunarMismatches++;
      continue;
    }
    result.compared++;
    const placed = new Map<string, string>();
    for (const palace of chart.palaces) {
      if (palace.majorFortune?.start !== item.fortunes[palace.branch]) result.fortuneMismatches++;
      for (const star of palace.stars ?? []) {
        if ((star.source ?? "natal") === "natal") placed.set(star.name, palace.branch);
      }
    }
    for (const [name, branch] of Object.entries(item.stars)) {
      const actual = placed.get(name);
      if (actual && actual !== branch) result.stars[name] = (result.stars[name] ?? 0) + 1;
    }
  }
  return result;
}

const han = (pillar: Pillar) =>
  "甲乙丙丁戊己庚辛壬癸"[STEMS.indexOf(pillar.stem)]! + "子丑寅卯辰巳午未申酉戌亥"[BRANCHES.indexOf(pillar.branch)]!;

export function compareBazi() {
  const { bazi, hiddenStems } = loadCharts();
  const result = { compared: bazi.length, pillars: 0, conception: 0, lifePalace: 0, hiddenStemOrder: [] as string[] };
  for (const item of bazi) {
    const [year, month, day, hour, minute] = item.wall;
    const chart = generateBaziChart(new Date(Date.UTC(year, month - 1, day, hour - 8, minute)), 120, 480, "M");
    const pillars = [chart.year, chart.month, chart.day, chart.hour].map(han);
    if (pillars.join() !== item.pillars.join()) result.pillars++;
    if (han(chart.derived.conception.pillar) !== item.conception) result.conception++;
    if (han(chart.derived.lifePalace.pillar) !== item.lifePalace) result.lifePalace++;
  }
  BRANCHES.forEach((branch, i) => {
    const actual = getHiddenStems(branch).map(({ stem }) => "甲乙丙丁戊己庚辛壬癸"[STEMS.indexOf(stem)]).join("");
    if (actual !== hiddenStems["子丑寅卯辰巳午未申酉戌亥"[i]!]!.join("")) result.hiddenStemOrder.push(branch);
  });
  return result;
}

/** Khác nguồn Hoa nhưng đúng truyền bản Nam Phái — không phải lỗi. */
export const VARIANT_STARS: Record<School, string[]> = {
  "nam-phai": ["Thiên Khôi", "Thiên Việt", "Thiên Quý"],
  "trung-chau": [],
};

/** Bác Sĩ (gốc) và Phi Liêm (đối cung) đứng yên dù đổi chiều nên không có ở đây. */
const BAC_SI_RING = [
  "Lực Sĩ", "Thanh Long", "Tiểu Hao", "Tướng Quân", "Tấu Thư",
  "Hỷ Thần", "Bệnh Phù", "Đại Hao", "Phục Binh", "Quan Phủ",
];

/** Phát hiện còn mở: mỗi lần sửa một quy tắc thì xóa khỏi đây, không thêm vào để cho xanh. */
export const OPEN_STARS: Record<School, string[]> = {
  "nam-phai": ["Linh Tinh", "Giải Thần", ...BAC_SI_RING],
  "trung-chau": ["Thiên Quý", "Thiên Sứ", "Thiên Thương"],
};
