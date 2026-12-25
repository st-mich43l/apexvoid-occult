import { describe, expect, it } from "vitest";
import { getEngine } from "@/lib/ziwei/chart";
import { ANNUAL_AXIS_DOMAINS } from "../../../../contracts/annual-axes";
import { analyzeAnnualAxesV15 } from "../analyze";
import { explainAnnualAxisV15 } from "../explain";
import { randomBirths } from "../reference";

describe.each(["nam-phai", "trung-chau"] as const)("diễn giải V0.15 %s", (school) => {
  const charts = randomBirths(60, 31).map((birth) => getEngine(school)!.calculate(birth));

  it("50 cộng ba lớp đúng bằng điểm; mỗi lớp cùng chiều với tín hiệu", () => {
    for (const chart of charts) {
      const { axes } = analyzeAnnualAxesV15(chart, school);
      for (const domain of ANNUAL_AXIS_DOMAINS) {
        const explanation = explainAnnualAxisV15(chart, school, domain);
        const { score, layers } = axes[domain];
        if (score === null) { expect(explanation).toBeNull(); continue; }
        const total = explanation!.layers.reduce((sum, { points }) => sum + points, 50);
        expect(total).toBeCloseTo(score, 6);
        for (const { layer, points, support, pressure } of explanation!.layers) {
          const { signal } = layers![layer];
          if (Math.abs(signal) > 0.05) expect(Math.sign(points)).toBe(Math.sign(signal));
          expect(support.length + pressure.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("nêu đúng cung của từng lớp", () => {
    const chart = getEngine(school)!.calculate({
      solarDate: "17/5/1990", birthHour: "Mão", gender: "male", timezone: "7", annualYear: "2026", flowBase: "luu-nien",
    });
    const [natal, decade, year] = explainAnnualAxisV15(chart, school, "career")!.layers.map(({ places }) => places);
    expect(natal![0]).toMatch(/^Cung Quan Lộc tại /);
    expect(decade![0]).toMatch(school === "nam-phai" ? /^Đại Vận tại / : /^Quan Lộc Đại Vận tại /);
    expect(year!.map((place) => place.split(" tại ")[0])).toEqual(
      school === "nam-phai" ? ["Tiểu Hạn", "Lưu đại hạn", "Lưu Quan Lộc"] : ["Lưu Quan Lộc"]);
  });
});
