import { describe, expect, it } from "vitest";
import { calculate } from "@/lib/ziwei/engine-nam-phai";
import { analyzeAnnualAxes } from "../..";
import { ANNUAL_AXIS_DOMAINS } from "../../../../contracts/annual-axes";
import { MAIN_STAR_READINGS_V14, mainStarReadingPoints } from "../../../../knowledge/annual-axes/v0.14";
import { analyzeAnnualAxesNamPhaiV12 } from "../../v0.12";
import { analyzeAnnualAxesNamPhaiV14 } from "../analyze";

const BRANCHES = ["Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu"];
const chartOf = (solarDate: string, birthHour: string, annualYear = "2026") =>
  calculate({ solarDate, birthHour, gender: "male", timezone: "7", annualYear, flowBase: "luu-nien" });

/** Mọi cách 14 chính tinh đóng vào 12 cung, lấy từ lá số thật. */
const seats = new Set<string>();
for (let day = 1; day <= 30; day++) {
  for (const hour of ["Tý", "Mão", "Ngọ", "Dậu"]) {
    for (const palace of chartOf(`${day}/6/1990`, hour).palaces) {
      const stars = (palace.stars ?? []).filter(({ layer }) => layer === "major").map(({ name }) => name).sort();
      if (stars.length) seats.add(`${palace.branch}|${stars.join("+")}`);
    }
  }
}

describe("câu luận chính tinh V0.14", () => {
  it("mỗi cung: mọi vị trí chính tinh có đúng một mục, không có vị trí bất khả", () => {
    expect(seats.size).toBe(120);
    const { readings, disputed, absent, sections } = MAIN_STAR_READINGS_V14;
    for (const palace of Object.keys(sections)) {
      const listed = [...readings, ...disputed, ...absent]
        .filter((entry) => entry.palace === palace)
        .flatMap(({ branches, stars }) => branches.map((branch) => `${branch}|${[...stars].sort().join("+")}`));
      expect(new Set(listed).size).toBe(listed.length);
      expect(new Set(listed)).toEqual(seats);
    }
  });

  // Chép tay từ sách.
  it.each([
    ["Tài Bạch", "Ngọ", ["Tử Vi"], 2],
    ["Tài Bạch", "Tỵ", ["Liêm Trinh", "Tham Lang"], -2],
    ["Quan Lộc", "Dần", ["Thái Dương", "Cự Môn"], 2],
    ["Quan Lộc", "Tý", ["Thất Sát"], 0],
    ["Thiên Di", "Thìn", ["Thái Âm"], -2],
    ["Điền Trạch", "Dậu", ["Thiên Cơ", "Cự Môn"], -2],
  ] as const)("%s tại %s, %j: %i", (palace, branch, stars, points) => {
    expect(mainStarReadingPoints(palace, branch, stars)).toBe(points);
  });

  it("cung bị loại và cung vô chính diệu không có điểm", () => {
    for (const branch of BRANCHES) {
      for (const palace of ["Tật Ách", "Nô Bộc", "Mệnh"]) {
        expect(mainStarReadingPoints(palace, branch, ["Thiên Phủ"])).toBeNull();
      }
      expect(mainStarReadingPoints("Tài Bạch", branch, [])).toBeNull();
    }
  });

  it("là bản nghiên cứu: trục sức khỏe bằng V0.12 và bản phát hành vẫn là V0.12", () => {
    const chart = chartOf("01/10/1998", "Dần");
    const v12 = analyzeAnnualAxesNamPhaiV12(chart);
    const v14 = analyzeAnnualAxesNamPhaiV14(chart);
    expect(v14.axes.health.score).toBe(v12.axes.health.finalScore);
    expect(analyzeAnnualAxes(chart, { school: "nam-phai" }).versions.engineVersion).toBe("0.12.0");
  });

  it("lớp lá số gốc không đổi theo năm xem và nằm trong ±1", () => {
    const nets = ["2024", "2025", "2026"].map((year) => {
      const { axes } = analyzeAnnualAxesNamPhaiV14(chartOf("15/8/1990", "Ngọ", year));
      return ANNUAL_AXIS_DOMAINS.map((domain) => axes[domain].natalNet);
    });
    expect(nets[1]).toEqual(nets[0]);
    expect(nets[2]).toEqual(nets[0]);
    for (const net of nets[0]!) expect(Math.abs(net)).toBeLessThanOrEqual(1);
  });
});
