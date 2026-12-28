import { describe, expect, it } from "vitest";
import type { BirthInput, School } from "@/types/chart";
import { getEngine } from "../../../../chart";
import { ANNUAL_AXIS_DOMAINS } from "../../../contracts/annual-axes";
import { explainAnnualAxis, factLabel } from "../explain";
import { analyzeAnnualAxes } from "../index";
import { analyzeAnnualAxesNamPhaiV12 } from "../v0.12/analyze";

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

  it("báo đúng khi Đại Vận không có yếu tố nào cho mặt đang xem", () => {
    for (const input of CASES) {
      const chart = getEngine("nam-phai")!.calculate(input);
      const { axes } = analyzeAnnualAxesNamPhaiV12(chart);
      for (const domain of ANNUAL_AXIS_DOMAINS) {
        const { decade } = axes[domain];
        expect(explainAnnualAxis(chart, "nam-phai", domain)!.silentDecade)
          .toBe(decade.availability !== "unavailable" && decade.contributors.length === 0);
      }
    }
  });

  it("lá mẫu: tình duyên 2026 hạ vì Lưu Hóa Kỵ và Lưu Kình Dương", () => {
    const result = explainAnnualAxis(getEngine("nam-phai")!.calculate(BASE), "nam-phai", "romance")!;
    expect(result.reasons.map(({ label, points }) => [label, points])).toEqual([["Lưu Hóa Kỵ", -7.8], ["Lưu Kình Dương", -3.4]]);
  });

  it("sao nâng và sao hạ triệt tiêu nhau: điểm từng sao vẫn đúng đơn vị", () => {
    // Lớp lưu niên của lá này có tổng bằng 0. Bản trước ghi Giải Thần +20,7, gấp 8 lần.
    const chart = getEngine("nam-phai")!.calculate({ ...BASE, solarDate: "1970-02-21", annualYear: "2027" });
    const result = explainAnnualAxis(chart, "nam-phai", "health")!;
    const annual = result.reasons.filter((reason) => reason.layer === "annual").map(({ label, points }) => [label, points]);
    expect(annual).toEqual([["Giải Thần", 2.6], ["Lưu Đà La", -1.7], ["Lưu Kình Dương", -1.7], ["Phúc Đức", 0.9]]);
  });

  it("điểm từng sao lưu niên tỷ lệ đúng với đóng góp trong engine", () => {
    for (const input of CASES) {
      const chart = getEngine("nam-phai")!.calculate(input);
      const { axes } = analyzeAnnualAxesNamPhaiV12(chart);
      for (const domain of ANNUAL_AXIS_DOMAINS) {
        const axis = axes[domain];
        if (axis.finalScore === null || Math.abs(axis.compositeNet) < 0.01) continue;
        // Bao nhiêu điểm cho một đơn vị đóng góp thô: 1/8 net, nhân trọng số lớp, nhân độ dốc của điểm.
        const perUnit = ((axis.finalScore - 50) / axis.compositeNet) * axis.profileWeights.annualTrigger / 8;
        const expected = new Map<string, number>();
        for (const c of axis.annual.contributors) {
          const key = `${c.physicalFactIds[0]}|lưu niên ${c.palaceName}`;
          expected.set(key, (expected.get(key) ?? 0) + (c.direction === "support" ? 1 : -1) * c.magnitude * perUnit);
        }
        for (const reason of explainAnnualAxis(chart, "nam-phai", domain)!.reasons.filter((x) => x.layer === "annual")) {
          expect(Math.abs(reason.points! - expected.get(`${reason.label}|${reason.palace}`)!), `${input.solarDate} ${domain} ${reason.label}`).toBeLessThan(0.16);
        }
      }
    }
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
