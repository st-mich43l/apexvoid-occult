import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { BirthInput, School } from "@/types/chart";
import { DOC_PATH, renderPlacementRules } from "@/scripts/placement-rules-doc";
import { getEngine } from "../../chart";
import { NAM_PHAI_MAIN_STARS, NAM_PHAI_RULES } from "../nam-phai";
import { TRUNG_CHAU_MAIN_STARS, TRUNG_CHAU_RULES } from "../trung-chau";
import type { PlacementRule } from "../types";

const SCHOOLS = [
  ["nam-phai", [...NAM_PHAI_MAIN_STARS, ...NAM_PHAI_RULES]],
  ["trung-chau", [...TRUNG_CHAU_MAIN_STARS, ...TRUNG_CHAU_RULES]],
] as const;

function starNames(rule: PlacementRule): string[] {
  const prefix = rule.annual ? "Lưu " : "";
  if ("void" in rule) return [rule.void];
  if ("ring" in rule) return rule.names.filter((_, i) => !rule.only || rule.only.includes(i)).map((n) => prefix + n);
  return [prefix + rule.star];
}

function chart(school: School, solarDate: string, overrides: Partial<BirthInput> = {}) {
  return getEngine(school)!.calculate({
    solarDate, birthHour: "Ngọ", gender: "male", timezone: "7", annualYear: "2026", flowBase: "luu-nien", ...overrides,
  } as BirthInput);
}

function branchOf(school: School, solarDate: string, star: string) {
  return chart(school, solarDate).palaces.find((p) => p.stars?.some((s) => s.name === star))?.branch;
}

describe.each(SCHOOLS)("bảng luật an sao %s", (school, rules) => {
  it("mọi sao trên lá số đều có luật", () => {
    const known = new Set(rules.flatMap(starNames));
    // Lưu Đẩu Quân do phần lưu nguyệt đặt; Tứ Hóa có bảng riêng theo phái.
    const placed = ["15/6/1987", "2/2/1990", "28/11/2003"].flatMap((date) =>
      chart(school, date).palaces.flatMap((p) => p.stars ?? []).filter((s) => !s.mutagen).map((s) => s.name));
    expect([...new Set(placed)].filter((name) => !known.has(name))).toEqual(["Lưu Đẩu Quân"]);
  });

  it("mỗi luật ghi rõ nguồn hoặc lý do chưa khớp", () => {
    for (const rule of rules) {
      const { ref, section, status, note } = rule.source;
      const label = starNames(rule).join();
      if (status === "chua-co") expect(ref, label).toBeUndefined();
      else expect(ref && section, label).toBeTruthy();
      if (status !== "khop") expect(note, label).toBeTruthy();
    }
  });
});

describe("ví dụ lấy từ nguồn, không lấy từ engine", () => {
  // Vương Đình Chi, An tinh khẩu quyết: mục 11, 14, 15, 19, 20.
  it.each([
    ["15/6/1986", "Thiên Khốc", "Thìn"], // năm Dần
    ["15/6/1986", "Thiên Hư", "Thân"],
    ["15/6/1989", "Hồng Loan", "Tuất"], // năm Tỵ
    ["15/6/1989", "Thiên Hỷ", "Thìn"],
    ["15/6/1989", "Thiên Quan", "Dậu"], // can Kỷ
    ["15/6/1989", "Thiên Phúc", "Dần"],
    ["15/6/1989", "Thiên Trù", "Thân"],
    ["15/6/1984", "Thiên Khôi", "Sửu"], // can Giáp
    ["15/6/1984", "Thiên Việt", "Mùi"],
  ])("Trung Châu, sinh %s: %s tại %s", (date, star, branch) => {
    expect(branchOf("trung-chau", date, star)).toBe(branch);
  });

  // Tân Biên §8.32: "Sinh năm Kỷ Hợi an Thiên Trù ở cung Thân".
  it("Nam Phái, sinh năm Kỷ Hợi: Thiên Trù tại Thân", () => {
    expect(branchOf("nam-phai", "15/6/1959", "Thiên Trù")).toBe("Thân");
  });

  // Tân Biên §8.31 lấy ví dụ can Đinh, Lưu Hà ở Thìn. Engine đang an Thân: CẦN THẦY DUYỆT.
  it.fails("Nam Phái, sinh can Đinh: Lưu Hà tại Thìn", () => {
    expect(branchOf("nam-phai", "15/6/1987", "Lưu Hà")).toBe("Thìn");
  });
});

it("các luật khác nguồn đang chờ thầy duyệt", () => {
  const differing = SCHOOLS.map(([school, rules]) => [
    school, rules.filter((r) => r.source.status === "khac").flatMap(starNames),
  ]);
  expect(differing).toEqual([["nam-phai", ["Thiên Trù", "Lưu Hà"]], ["trung-chau", []]]);
});

it("tài liệu luật an sao khớp với bảng luật", () => {
  expect(readFileSync(DOC_PATH, "utf8")).toBe(renderPlacementRules());
});
