import { describe, expect, it } from "vitest";
import { generateBaziChart } from "./bazi-engine";
import { DEFAULT_CONVENTIONS } from "./conventions";
import { getLifePalace } from "./derived-pillars";
import { getHiddenStems } from "./hidden-stems";

describe("Mệnh Cung", () => {
  // Hai ví dụ tính sẵn trong tài liệu, không lấy từ engine.
  it.each([
    ["Thìn", "Ngọ", "Mùi"], // abcd220827.pixnet.net: 14 - (3 + 5) = 6
    ["Ngọ", "Dậu", "Dần"], // bazitai.com/blog/4002: tháng 5 giờ Dậu
  ])("tháng %s giờ %s -> %s", (month, hour, expected) => {
    expect(getLifePalace("Giáp", month, hour).branch).toBe(expected);
  });

  it("khớp phép đếm tay Tý -> tháng -> Mão cho cả 144 tổ hợp", () => {
    const branches = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tị", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
    for (let month = 1; month <= 12; month++) {
      for (let hour = 0; hour < 12; hour++) {
        let palace = (12 - (month - 1)) % 12; // tháng Giêng tại Tý, đếm nghịch
        for (let h = hour; h !== 3; h = (h + 1) % 12) palace = (palace + 1) % 12; // đếm thuận tới Mão
        const monthBranch = branches[(month + 1) % 12]!;
        expect(getLifePalace("Giáp", monthBranch, branches[hour]!).branch).toBe(branches[palace]);
      }
    }
  });

  it("sinh sau Trung Khí thì tính sang tháng kế", () => {
    // Vũ Thủy 2024: 19/02 11:13 (UTC+7). Giờ Ngọ: Dần 14-(1+5)=8 -> Dậu; Mão 14-(2+5)=7 -> Thân.
    const at = (hour: number, minute: number, conventions = DEFAULT_CONVENTIONS) =>
      generateBaziChart(new Date(Date.UTC(2024, 1, 19, hour - 7, minute)), 105.8, 420, "M", conventions)
        .derived.lifePalace.pillar.branch;
    expect(at(11, 5)).toBe("Dậu");
    expect(at(11, 20)).toBe("Thân");
    expect(at(11, 20, { ...DEFAULT_CONVENTIONS, lifePalaceMonth: "jieQi" })).toBe("Dậu");
  });
});

it("tứ sinh Dần, Thân, Tị, Hợi: Trung khí là can Trường Sinh tại chi đó", () => {
  const middle = (branch: string) => getHiddenStems(branch).find(({ type }) => type === "Trung khí")?.stem;
  expect(["Dần", "Thân", "Tị", "Hợi"].map(middle)).toEqual(["Bính", "Nhâm", "Canh", "Giáp"]);
});
