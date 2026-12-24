import { describe, expect, it } from "vitest";
import type { BirthInput, School } from "@/types/chart";
import { getEngine } from "../../../../chart";
import { ANNUAL_AXIS_DOMAINS } from "../../../contracts/annual-axes";
import { explainAnnualAxis, factLabel } from "../explain";
import { analyzeAnnualAxes } from "../index";

const BASE: BirthInput = {
  solarDate: "1991-09-21", birthHour: "Dậu", gender: "female", timezone: "7", annualYear: "2026", flowBase: "dai-van",
};
const HOURS = ["Tý", "Mão", "Ngọ", "Tuất"];
const CASES: BirthInput[] = Array.from({ length: 24 }, (_, i) => ({
  ...BASE,
  solarDate: `${1950 + i * 2}-${String((i % 12) + 1).padStart(2, "0")}-${String((i * 7) % 28 + 1).padStart(2, "0")}`,
  birthHour: HOURS[i % 4]!, gender: i % 2 ? "male" : "female", annualYear: String(2010 + i),
}));

describe("explainAnnualAxis", () => {
  it("Nam Phái: 50 cộng điểm từng yếu tố đúng bằng điểm đã phát hành", () => {
    for (const input of CASES) {
      const chart = getEngine("nam-phai")!.calculate(input);
      const { axes } = analyzeAnnualAxes(chart, { school: "nam-phai" });
      for (const domain of ANNUAL_AXIS_DOMAINS) {
        const result = explainAnnualAxis(chart, "nam-phai", domain)!;
        expect(result.score).toBe(axes[domain].score);
        const sum = result.reasons.reduce((total, reason) => total + Math.round(reason.points! * 10), 500);
        expect(sum, `${input.solarDate} ${domain}`).toBe(Math.round(result.score * 10));
        for (const reason of result.reasons) expect(reason.direction).toBe(reason.points! > 0 ? "support" : "pressure");
      }
    }
  });

  it("lá mẫu: tình duyên 2026 hạ vì Lưu Hóa Kỵ và Lưu Kình Dương", () => {
    const result = explainAnnualAxis(getEngine("nam-phai")!.calculate(BASE), "nam-phai", "romance")!;
    expect(result.reasons.map(({ label, points }) => [label, points])).toEqual([["Lưu Hóa Kỵ", -7.8], ["Lưu Kình Dương", -3.4]]);
  });

  it("Trung Châu: chỉ xếp hạng, không gán điểm giả", () => {
    const chart = getEngine("trung-chau")!.calculate(BASE);
    for (const domain of ANNUAL_AXIS_DOMAINS) {
      const result = explainAnnualAxis(chart, "trung-chau", domain)!;
      expect(result.additive).toBe(false);
      expect(result.score).toBe(analyzeAnnualAxes(chart, { school: "trung-chau" }).axes[domain].score);
      expect(result.reasons.length).toBeGreaterThan(0);
      expect(result.reasons.every((reason) => reason.points === null)).toBe(true);
    }
  });

  it("nhãn đọc được, không lộ mã nội bộ", () => {
    expect(factLabel("mf-xf:natal:Bính:Hóa Kỵ:Liêm Trinh:6")).toBe("Hóa Kỵ (Liêm Trinh)");
    expect(factLabel("element-relation:root-palace:menh:3")).toBe("Đại Vận về cung Mệnh");
    expect(factLabel("principal-dignity:3:Thiên Tướng:Đắc")).toBe("Thiên Tướng đắc");
    for (const school of ["nam-phai", "trung-chau"] as School[]) for (const input of CASES) {
      const chart = getEngine(school)!.calculate(input);
      for (const domain of ANNUAL_AXIS_DOMAINS) {
        for (const reason of explainAnnualAxis(chart, school, domain)?.reasons ?? []) {
          expect(reason.label).toMatch(/^\p{Lu}/u);
          expect(reason.label).not.toMatch(/[:_]|\d|undefined/);
        }
      }
    }
  });
});
