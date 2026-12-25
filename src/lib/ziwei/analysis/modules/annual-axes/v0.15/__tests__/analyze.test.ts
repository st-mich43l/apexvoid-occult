import { describe, expect, it } from "vitest";
import { getEngine } from "@/lib/ziwei/chart";
import type { BirthInput, School } from "@/types/chart";
import { analyzeAnnualAxes } from "../..";
import { ANNUAL_AXIS_DOMAINS } from "../../../../contracts/annual-axes";
import { POLICY_V15, REFERENCE_V15 } from "../../../../knowledge/annual-axes/v0.15";
import { analyzeAnnualAxesV15, bandOf, combineLayers } from "../analyze";
import { readElements, relationTo } from "../element-relations";
import { readPalace } from "../read-palace";
import { measureReference, randomBirths } from "../reference";

const SCHOOLS = ["nam-phai", "trung-chau"] as const;
const SAMPLE: BirthInput = {
  solarDate: "17/5/1990", birthHour: "Mão", gender: "male", timezone: "7", annualYear: "2026", flowBase: "luu-nien",
};
const chartOf = (school: School, input: Partial<BirthInput> = {}) =>
  getEngine(school)!.calculate({ ...SAMPLE, ...input });

describe("cộng ba lớp", () => {
  it.each(POLICY_V15.outcomeTable)("$outcome: gốc $natal, vận $decade, năm $year → $score", (row) => {
    expect(combineLayers(row)).toBe(row.score);
  });

  it("trọng số theo đúng điều bảng đòi hỏi: năm = vận + gốc, vận nặng hơn gốc", () => {
    const { natal, decade, year } = POLICY_V15.layerWeights;
    expect(natal + decade).toBeCloseTo(year);
    expect(decade).toBeGreaterThan(natal);
  });

  it("nhãn đổi đúng tại mốc", () => {
    expect([75, 74.9, 60, 59.9, 40, 39.9, 25, 24.9, 0].map(bandOf)).toEqual([
      "very-favourable", "favourable", "favourable", "average", "average", "careful", "careful", "difficult", "difficult",
    ]);
  });
});

describe("đọc một cung", () => {
  // Tính tay. Nam Phái, Quan Lộc tại Ngọ: Phá Quân miếu 1 + Thiên Khôi 1;
  // xung Tý: (Liêm, Tướng vượng 1 − Linh Tinh 1) × ½; tam hợp Tuất: Tham Lang 1 × ¼;
  // tam hợp Dần: (Thất Sát 1 + Thiên Việt 1 − Địa Kiếp 1) × ¼.
  it.each([
    ["nam-phai", "Quan Lộc", 0, 2.5],
    // Thêm nửa lực sao lưu: Lưu Văn Khúc và Lưu Kình Dương triệt tiêu, Lưu Hóa Kỵ ở cung xung −¼.
    ["nam-phai", "Quan Lộc", 0.5, 2.25],
    ["nam-phai", "Phu Thê", 0, 1.5],
    ["trung-chau", "Quan Lộc", 0, 0.5],
    ["trung-chau", "Phu Thê", 0, 1.125],
  ] as const)("%s, %s, lực sao lưu %d: %d", (school, name, flowStrength, expected) => {
    const chart = chartOf(school);
    const { index } = chart.palaces.find((palace) => palace.name === name)!;
    expect(readPalace(chart, index, { flowStrength }).value).toBeCloseTo(expected, 10);
  });

  it("cung vô chính diệu mượn chính tinh của cung đối diện", () => {
    let checked = 0;
    for (const birth of randomBirths(40, 5)) {
      const chart = getEngine("nam-phai")!.calculate(birth);
      for (const palace of chart.palaces) {
        const mainOf = (index: number) => chart.palaces.find((p) => p.index === index)!.stars!
          .filter(({ layer }) => layer === "major").map(({ name }) => name);
        if (mainOf(palace.index).length > 0) continue;
        checked++;
        const seated = readPalace(chart, palace.index).facts.filter(({ role, main }) => role === "self" && main);
        expect(seated.map(({ star }) => star)).toEqual(mainOf((palace.index + 6) % 12));
        expect(seated.every(({ borrowed }) => borrowed)).toBe(true);
      }
    }
    expect(checked).toBeGreaterThan(20);
  });
});

describe.each(SCHOOLS)("V0.15 %s", (school) => {
  const charts = randomBirths(60, 9).map((birth) => getEngine(school)!.calculate(birth));

  it("mọi lớp của mọi trục đều có chính tinh, điểm lớp bằng tổng các sao và ngũ hành", () => {
    for (const chart of charts) {
      for (const { score, layers } of Object.values(analyzeAnnualAxesV15(chart, school).axes)) {
        if (score === null) continue;
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
        for (const { value, parts } of Object.values(layers!)) {
          expect(parts.reduce((sum, { share }) => sum + share, 0)).toBeCloseTo(1);
          const total = parts.flatMap(({ share, reading, elements }) =>
            [...reading.facts, ...(elements ? [elements] : [])].map(({ points }) => share * points));
          expect(total.reduce((a, b) => a + b, 0)).toBeCloseTo(value, 10);
          for (const { reading } of parts) {
            expect(reading.facts.some(({ main, role }) => main && role === "self")).toBe(true);
          }
        }
      }
    }
  });

  it("đổi năm trong cùng Đại Vận chỉ đổi lớp năm", () => {
    const [a, b] = ["2026", "2027"].map((annualYear) => analyzeAnnualAxesV15(chartOf(school, { annualYear }), school).axes);
    for (const domain of ANNUAL_AXIS_DOMAINS) {
      expect(b![domain].layers!.natal).toEqual(a![domain].layers!.natal);
      expect(b![domain].layers!.decade).toEqual(a![domain].layers!.decade);
    }
    expect(ANNUAL_AXIS_DOMAINS.some((d) => a![d].layers!.year.value !== b![d].layers!.year.value)).toBe(true);
  });

  it("mức thường gặp khớp phép đo lại", () => {
    const measured = measureReference(randomBirths(1000, 20261224).map((b) => getEngine(school)!.calculate(b)), school);
    expect(REFERENCE_V15[school]).toEqual(measured);
  });

  it("chưa vào Đại Vận thì không có điểm", () => {
    const { axes } = analyzeAnnualAxesV15(chartOf(school, { solarDate: "17/5/2025" }), school);
    for (const axis of Object.values(axes)) {
      expect(axis).toMatchObject({ score: null, band: null, reasonCodes: ["missing-major-fortune"] });
    }
  });

  it("chưa phát hành", () => {
    expect(analyzeAnnualAxes(chartOf(school), { school }).versions.engineVersion)
      .toBe(school === "nam-phai" ? "0.12.0" : "0.2.0");
  });
});

describe("ngũ hành cung nhập hạn (Nam Phái)", () => {
  const { points } = POLICY_V15.elementRelations;

  // Năm ví dụ của Tân Biên, sách đều xếp vào loại xấu.
  it.each([
    ["Kim", "Tý", "iGenerate"],
    ["Mộc", "Ngọ", "iGenerate"],
    ["Thủy", "Dần", "iGenerate"],
    ["Hỏa", "Dậu", "iControl"],
    ["Thổ", "Mão", "controlsMe"],
  ] as const)("Mệnh %s, hạn đến %s: %s, điểm âm", (menh, branch, relation) => {
    expect(relationTo(menh, POLICY_V15.branchElements[branch])).toBe(relation);
    expect(points[relation]).toBeLessThan(0);
  });

  it("thuận lý (cung sinh chính tinh, chính tinh sinh Mệnh) tốt, chiều ngược lại xấu", () => {
    expect([relationTo("Mộc", "Thủy"), relationTo("Thủy", "Kim")]).toEqual(["generatesMe", "generatesMe"]);
    expect([relationTo("Thủy", "Mộc"), relationTo("Kim", "Thủy")]).toEqual(["iGenerate", "iGenerate"]);
  });

  it("thứ tự: sinh nhập > bình hòa > khắc xuất > sinh xuất và khắc nhập", () => {
    expect(points.generatesMe).toBeGreaterThan(points.same);
    expect(points.same).toBeGreaterThan(points.iControl);
    expect(points.iControl).toBeGreaterThan(points.iGenerate);
    expect(points.iGenerate).toBe(points.controlsMe);
  });

  it("dùng hành của chính tinh theo Tân Biên", () => {
    expect(POLICY_V15.mainStarElements["Tham Lang"]).toBe("Thủy");
    expect(POLICY_V15.mainStarElements["Thiên Lương"]).toBe("Mộc");
  });

  // Tính tay: Canh Ngọ Mệnh Thổ. Dần (Mộc) khắc Mệnh −1; Mộc với Thất Sát (Kim): Sát khắc cung −½;
  // Thất Sát với Mệnh: Mệnh sinh −1. Trung bình −2½ ÷ 3.
  it("cung Dần có Thất Sát, Mệnh Thổ", () => {
    const chart = chartOf("nam-phai");
    const palace = chart.palaces.find(({ branch }) => branch === "Dần")!;
    expect(readElements(chart, palace.index).points).toBeCloseTo(-2.5 / 3, 10);
  });

  it("không đổi sang Cục sau 30 tuổi", () => {
    const at = (annualYear: string) => {
      const chart = chartOf("nam-phai", { annualYear });
      return chart.palaces.map(({ index }) => readElements(chart, index).points);
    };
    expect(at("2030")).toEqual(at("2010"));
  });
});

describe("lưu đại hạn", () => {
  // Tân Biên: năm đầu ở cung gốc, năm hai cung xung, năm ba lùi (hoặc tiến) một cung, năm tư trở lại cung xung.
  it.each([
    ["male", ["Thìn", "Tuất", "Dậu", "Tuất", "Hợi", "Tý", "Sửu", "Dần", "Mão", "Thìn"]],
    ["female", ["Tý", "Ngọ", "Mùi", "Ngọ", "Tỵ", "Thìn", "Mão", "Dần", "Sửu", "Tý"]],
  ] as const)("tuổi Canh Ngọ, %s, Đại Vận 25–34", (gender, branches) => {
    const seen = branches.map((_, i) => {
      const chart = chartOf("nam-phai", { gender, annualYear: String(2014 + i) });
      const { layers } = analyzeAnnualAxesV15(chart, "nam-phai").axes.career;
      const { palaceIndex } = layers!.year.parts.find(({ source }) => source === "moving-decade")!.reading;
      return chart.palaces.find(({ index }) => index === palaceIndex)!.branch;
    });
    expect(seen).toEqual(branches);
  });
});

describe("khác biệt trường phái", () => {
  it("Nam Phái: cung Đại Vận là nền chung; Tiểu Hạn và lưu đại hạn nằm trong lớp năm", () => {
    const { axes } = analyzeAnnualAxesV15(chartOf("nam-phai"), "nam-phai");
    expect(new Set(ANNUAL_AXIS_DOMAINS.map((d) => axes[d].layers!.decade.parts[0]!.reading.palaceIndex)).size).toBe(1);
    expect(axes.career.layers!.year.parts.map(({ source }) => source)).toEqual([
      "small-limit", "moving-decade", "annual-palace",
    ]);
  });

  it("Trung Châu: mỗi lĩnh vực có cung riêng trong Đại Vận, không dùng Tiểu Hạn", () => {
    const { axes } = analyzeAnnualAxesV15(chartOf("trung-chau"), "trung-chau");
    expect(new Set(ANNUAL_AXIS_DOMAINS.map((d) => axes[d].layers!.decade.parts[0]!.reading.palaceIndex)).size).toBe(6);
    expect(axes.career.layers!.year.parts.map(({ source }) => source)).toEqual(["annual-palace"]);
  });
});
