import { describe, expect, it } from "vitest";
import type { BirthInput, ChartData, School } from "@/types/chart";
import { solarToLunar } from "../../calendar/lunar-vn";
import { calculateBaziPillars } from "../../bazi/pillars";
import { birthDateNotes } from "../birth-date-notes";
import { buildChartText, getEngine } from "../chart";

const base: BirthInput = {
  solarDate: "1991-09-21", birthHour: "Dậu", gender: "female", timezone: "7", annualYear: "2026", flowBase: "luu-nien",
};
const calc = (school: School, patch: Partial<BirthInput>) => getEngine(school)!.calculate({ ...base, ...patch });
const placements = (chart: ChartData) =>
  chart.palaces.map((p) => [p.branch, p.name, p.isThan, (p.stars ?? []).map((s) => `${s.name}|${s.source ?? ""}`)]);

// 2020 nhuận tháng 4: 23/5–20/6/2020. Ngày âm viết tay, không lấy từ engine.
const LEAP_15 = "2020-06-06"; // 15/4 nhuận
const LEAP_16 = "2020-06-07"; // 16/4 nhuận
const MONTH_4_15 = "2020-05-07"; // 15/4
const MONTH_4_16 = "2020-05-08"; // 16/4
const MONTH_5_16 = "2020-07-06"; // 16/5

describe("sinh tháng nhuận", () => {
  it("ngày mẫu đúng ngày âm đã ghi", () => {
    expect(solarToLunar(6, 6, 2020, 7)).toEqual({ day: 15, month: 4, year: 2020, leap: 1 });
    expect(solarToLunar(7, 6, 2020, 7)).toEqual({ day: 16, month: 4, year: 2020, leap: 1 });
    expect(solarToLunar(6, 7, 2020, 7)).toEqual({ day: 16, month: 5, year: 2020, leap: 0 });
  });

  it("Trung Châu: nửa đầu theo tháng trước, nửa sau theo tháng sau (Vương Đình Chi)", () => {
    for (const birthHour of ["Tý", "Mão", "Dậu"]) for (const gender of ["male", "female"] as const) {
      const at = (solarDate: string) => placements(calc("trung-chau", { solarDate, birthHour, gender }));
      expect(at(LEAP_15)).toEqual(at(MONTH_4_15));
      expect(at(LEAP_16)).toEqual(at(MONTH_5_16));
      expect(at(LEAP_16)).not.toEqual(at(MONTH_4_16));
    }
  });

  it("Nam Phái: sao bản mệnh giữ số tháng như trước, có ghi chú", () => {
    const natal = (solarDate: string) =>
      calc("nam-phai", { solarDate }).palaces.map((p) => [p.name, (p.stars ?? []).filter((s) => s.source !== "annual").map((s) => s.name)]);
    expect(natal(LEAP_16)).toEqual(natal(MONTH_4_16));
    expect(birthDateNotes({ ...base, solarDate: LEAP_16 }, "nam-phai")).toHaveLength(1);
    expect(birthDateNotes({ ...base, solarDate: LEAP_15 }, "nam-phai")).toEqual([]);
  });

  it("tháng lịch hiển thị không bị đổi", () => {
    const chart = calc("trung-chau", { solarDate: LEAP_16 });
    expect(chart.lunar).toEqual({ day: 16, month: 4, year: 2020, leap: 1 });
  });
});

describe("giờ Tý", () => {
  it("bỏ trống hoặc giữ ngày: lá số như trước", () => {
    for (const school of ["nam-phai", "trung-chau"] as School[]) {
      expect(calc(school, { birthHour: "Tý", ziDay: "entered" })).toEqual(calc(school, { birthHour: "Tý" }));
    }
  });

  it("tính sang ngày sau: bằng lá số giờ Tý của ngày hôm sau, kể cả qua năm", () => {
    for (const school of ["nam-phai", "trung-chau"] as School[]) {
      expect(calc(school, { solarDate: "1999-12-31", birthHour: "Tý", ziDay: "next" }))
        .toEqual(calc(school, { solarDate: "2000-01-01", birthHour: "Tý" }));
    }
  });

  it("chỉ áp cho giờ Tý và từ chối giá trị lạ", () => {
    expect(calc("nam-phai", { ziDay: "next" })).toEqual(calc("nam-phai", {}));
    expect(() => calc("nam-phai", { birthHour: "Tý", ziDay: "x" as never })).toThrow();
  });

  it("khớp trụ ngày Bát Tự khi cùng đổi ngày lúc 23 giờ", () => {
    for (const day of [1, 15, 28]) {
      const born = new Date(Date.UTC(1988, 1, day, 23, 30) - 7 * 3_600_000);
      const pillar = calculateBaziPillars(born, 105.8, 420, "M").day;
      const chart = calc("nam-phai", { solarDate: `1988-02-${String(day).padStart(2, "0")}`, birthHour: "Tý", ziDay: "next" });
      expect([chart.birthDayStem, chart.birthDayBranch]).toEqual([pillar.stem, pillar.branch]);
    }
  });
});

describe("âm lịch trước 1976", () => {
  it("Tết Mậu Thân 1968: 29/1 theo UTC+7, 30/1 theo UTC+8", () => {
    const [note] = birthDateNotes({ ...base, solarDate: "1968-01-29" }, "nam-phai");
    expect(note).toContain("1/1/1968 (UTC+7)");
    expect(note).toContain("(UTC+8)");
    expect(note).toContain("đang dùng UTC+7");
    expect(buildChartText(calc("nam-phai", { solarDate: "1968-01-29" }), "nam-phai", "female", [note!])).toContain(`Lưu ý: ${note}`);
  });

  it("không ghi chú khi hai lịch trùng nhau hoặc từ 1976", () => {
    expect(birthDateNotes(base, "nam-phai")).toEqual([]);
    expect(birthDateNotes({ ...base, solarDate: "2007-02-17" }, "nam-phai")).toEqual([]);
  });
});
