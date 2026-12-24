/**
 * PR #256 — intentional Nam Phái vs Trung Châu Calculation Core boundaries.
 *
 * These tests lock released school differences so later shared extraction
 * cannot silently collapse them. Expected values are frozen literals from
 * current released baseline behavior — not derived from the policy tables
 * under refactor.
 */
import { describe, expect, it } from "vitest";
import type { BirthInput, ChartData, ChartStar } from "@/types/chart";
import { getEngine } from "../chart";

/** Golden-adjacent mid-year fixture; hour Dậu exposes Linh direction divergence. */
const FIXTURE_2013_DAU: BirthInput = {
  solarDate: "15/06/2013",
  birthHour: "Dậu",
  gender: "male",
  timezone: "7",
  annualYear: "2026",
  flowBase: "luu-nien",
};

/** Canh Ngọ birth — locks Canh Khôi/Việt, TC majorMutagens, signature stars. */
const FIXTURE_1990_CANH: BirthInput = {
  solarDate: "15/08/1990",
  birthHour: "Ngọ",
  gender: "female",
  timezone: "7",
  annualYear: "2026",
  flowBase: "luu-nien",
};

function natalStarBranch(chart: ChartData, starName: string): string | null {
  for (const palace of chart.palaces) {
    const hit = (palace.stars ?? []).find(
      (star: ChartStar) =>
        star.name === starName &&
        (star.source === "natal" || star.source === undefined),
    );
    if (hit) return palace.branch;
  }
  return null;
}

function hasNatalStar(chart: ChartData, starName: string): boolean {
  return natalStarBranch(chart, starName) !== null;
}

function hasStarNamed(chart: ChartData, starName: string): boolean {
  return chart.palaces.some((palace) =>
    (palace.stars ?? []).some((star) => star.name === starName),
  );
}

describe("school boundaries — Canh Tứ Hóa (SCHOOL_POLICY)", () => {
  it("Nam Phái Canh Khoa is Thái Âm (frozen)", () => {
    const targets = getEngine("nam-phai")!.tuHoaTargets("Canh");
    expect(targets).toEqual([
      { mutagen: "Lộc", starName: "Thái Dương" },
      { mutagen: "Quyền", starName: "Vũ Khúc" },
      { mutagen: "Khoa", starName: "Thái Âm" },
      { mutagen: "Kỵ", starName: "Thiên Đồng" },
    ]);
  });

  it("Trung Châu Canh Khoa is Thiên Phủ (frozen)", () => {
    const targets = getEngine("trung-chau")!.tuHoaTargets("Canh");
    expect(targets).toEqual([
      { mutagen: "Lộc", starName: "Thái Dương" },
      { mutagen: "Quyền", starName: "Vũ Khúc" },
      { mutagen: "Khoa", starName: "Thiên Phủ" },
      { mutagen: "Kỵ", starName: "Thiên Đồng" },
    ]);
  });
});

describe("school boundaries — Canh Khôi / Việt (SCHOOL_POLICY)", () => {
  it("Nam Phái Canh: Thiên Khôi Ngọ / Thiên Việt Dần", () => {
    const chart = getEngine("nam-phai")!.calculate(FIXTURE_1990_CANH);
    expect(chart.yearStem).toBe("Canh");
    expect(natalStarBranch(chart, "Thiên Khôi")).toBe("Ngọ");
    expect(natalStarBranch(chart, "Thiên Việt")).toBe("Dần");
  });

  it("Trung Châu Canh: Thiên Khôi Sửu / Thiên Việt Mùi", () => {
    const chart = getEngine("trung-chau")!.calculate(FIXTURE_1990_CANH);
    expect(chart.yearStem).toBe("Canh");
    expect(natalStarBranch(chart, "Thiên Khôi")).toBe("Sửu");
    expect(natalStarBranch(chart, "Thiên Việt")).toBe("Mùi");
  });
});

describe("school boundaries — Linh Tinh direction (SCHOOL_ALGORITHM)", () => {
  it("Âm Nữ: Nam Phái goes backward to Sửu, Trung Châu forward to Mùi", () => {
    const amNu: BirthInput = { ...FIXTURE_2013_DAU, gender: "female" };
    const nam = getEngine("nam-phai")!.calculate(amNu);
    const tc = getEngine("trung-chau")!.calculate(amNu);
    expect(natalStarBranch(nam, "Linh Tinh")).toBe("Sửu");
    expect(natalStarBranch(tc, "Linh Tinh")).toBe("Mùi");
  });
});

describe("Bác Sĩ direction — same rule in both schools", () => {
  it("Âm Nam (directionSign -1): Lực Sĩ is one palace behind Bác Sĩ", () => {
    const nam = getEngine("nam-phai")!.calculate(FIXTURE_2013_DAU);
    const tc = getEngine("trung-chau")!.calculate(FIXTURE_2013_DAU);
    expect(nam.directionSign).toBe(-1);
    expect(tc.directionSign).toBe(-1);
    expect(natalStarBranch(nam, "Bác Sĩ")).toBe("Tý");
    expect(natalStarBranch(nam, "Lực Sĩ")).toBe("Hợi");
    expect(natalStarBranch(tc, "Bác Sĩ")).toBe("Tý");
    expect(natalStarBranch(tc, "Lực Sĩ")).toBe("Hợi");
  });
});

describe("Hỏa Tinh / Linh Tinh — Nam Phái, all four polarity/gender cases", () => {
  // Bính Dần (1986): Hỏa khởi Sửu, Linh khởi Mão. Ất Hợi (1995): Hỏa khởi Dậu, Linh khởi Tuất.
  // Giờ Thìn = đếm 4 cung. Vị trí suy tay từ quy tắc, không lấy từ engine.
  it.each([
    ["Dương Nam", "15/06/1986", "male", "Tỵ", "Hợi"],
    ["Dương Nữ", "15/06/1986", "female", "Dậu", "Mùi"],
    ["Âm Nam", "15/06/1995", "male", "Tỵ", "Dần"],
    ["Âm Nữ", "15/06/1995", "female", "Sửu", "Ngọ"],
  ] as const)("%s", (_label, solarDate, gender, hoa, linh) => {
    const chart = getEngine("nam-phai")!.calculate({
      solarDate, gender, birthHour: "Thìn", timezone: "7", annualYear: "2026", flowBase: "luu-nien",
    });
    expect(natalStarBranch(chart, "Hỏa Tinh")).toBe(hoa);
    expect(natalStarBranch(chart, "Linh Tinh")).toBe(linh);
  });
});

describe("Giải Thần — Nam Phái, theo chi năm, đồng cung Phượng Các", () => {
  it.each([["Tý", 1984, "Tuất"], ["Sửu", 1985, "Dậu"], ["Dần", 1986, "Thân"], ["Hợi", 1995, "Hợi"]] as const)(
    "tuổi %s", (_branch, year, expected) => {
      for (const month of [3, 6, 9]) { // đổi tháng không làm đổi cung
        const chart = getEngine("nam-phai")!.calculate({
          solarDate: `15/${month}/${year}`, gender: "male", birthHour: "Ngọ", timezone: "7", annualYear: "2026", flowBase: "luu-nien",
        });
        expect(natalStarBranch(chart, "Giải Thần")).toBe(expected);
        expect(natalStarBranch(chart, "Phượng Các")).toBe(expected);
      }
    },
  );
});

describe("Trung Châu — Thiên Quý, Thiên Thương, Thiên Sứ", () => {
  const calc = (school: "nam-phai" | "trung-chau", solarDate: string, gender: "male" | "female") =>
    getEngine(school)!.calculate({
      solarDate, gender, birthHour: "Thìn", timezone: "7", annualYear: "2026", flowBase: "luu-nien",
    });

  it("Thiên Quý counts forward from Văn Khúc, then one palace back", () => {
    // 15/06/1986 = 9/5 Bính Dần. Giờ Thìn: Văn Khúc tại Thân; thuận 8 cung tới Thìn, lùi một tới Mão.
    const chart = calc("trung-chau", "15/06/1986", "male");
    expect(chart.lunar.day).toBe(9);
    expect(natalStarBranch(chart, "Văn Khúc")).toBe("Thân");
    expect(natalStarBranch(chart, "Thiên Quý")).toBe("Mão");
    // Nam Phái đếm nghịch: Thân lùi 8 tới Tý, lùi thêm một cung ngược chiều đếm tới Sửu.
    expect(natalStarBranch(calc("nam-phai", "15/06/1986", "male"), "Thiên Quý")).toBe("Sửu");
  });

  it.each([
    ["Dương Nam", "15/06/1986", "male", "Nô Bộc", "Tật Ách"],
    ["Dương Nữ", "15/06/1986", "female", "Tật Ách", "Nô Bộc"],
    ["Âm Nam", "15/06/1995", "male", "Tật Ách", "Nô Bộc"],
    ["Âm Nữ", "15/06/1995", "female", "Nô Bộc", "Tật Ách"],
  ] as const)("%s: Thiên Thương and Thiên Sứ", (_label, solarDate, gender, thuong, su) => {
    const palaceOf = (school: "nam-phai" | "trung-chau", star: string) =>
      calc(school, solarDate, gender).palaces.find((palace) => palace.stars?.some(({ name }) => name === star))?.name;
    expect(palaceOf("trung-chau", "Thiên Thương")).toBe(thuong);
    expect(palaceOf("trung-chau", "Thiên Sứ")).toBe(su);
    expect(palaceOf("nam-phai", "Thiên Thương")).toBe("Nô Bộc");
    expect(palaceOf("nam-phai", "Thiên Sứ")).toBe("Tật Ách");
  });
});

describe("Bác Sĩ ring — Nam Phái, all four polarity/gender cases", () => {
  // Giáp (1984) Lộc Tồn tại Dần, Ất (1985) tại Mão. Vị trí suy tay từ quy tắc, không lấy từ engine.
  it.each([
    ["Dương Nam", "15/06/1984", "male", "Dần", "Mão", "Hợi"],
    ["Dương Nữ", "15/06/1984", "female", "Dần", "Sửu", "Tỵ"],
    ["Âm Nam", "15/06/1985", "male", "Mão", "Dần", "Ngọ"],
    ["Âm Nữ", "15/06/1985", "female", "Mão", "Thìn", "Tý"],
  ] as const)("%s", (_label, solarDate, gender, bacSi, lucSi, daiHao) => {
    const chart = getEngine("nam-phai")!.calculate({
      solarDate, gender, birthHour: "Ngọ", timezone: "7", annualYear: "2026", flowBase: "luu-nien",
    });
    expect(natalStarBranch(chart, "Bác Sĩ")).toBe(bacSi);
    expect(natalStarBranch(chart, "Lực Sĩ")).toBe(lucSi);
    expect(natalStarBranch(chart, "Đại Hao")).toBe(daiHao);
  });
});

describe("school boundaries — annualPalace / Tiểu Hạn", () => {
  it("Nam: annualPalace equals smallLimitPalace (Tiểu Hạn)", () => {
    const nam = getEngine("nam-phai")!.calculate(FIXTURE_2013_DAU);
    expect(nam.smallLimitPalace).not.toBeNull();
    expect(nam.smallLimitPalace).toBeDefined();
    expect(nam.annualPalace?.branch).toBe(nam.smallLimitPalace!.branch);
    expect(nam.annualPalace?.branch).toBe("Thân");
    expect(nam.annualPalace?.branch).not.toBe(nam.taiTuePalace?.branch);
  });

  it("Trung Châu: annualPalace equals taiTuePalace (Lưu Thái Tuế)", () => {
    const tc = getEngine("trung-chau")!.calculate(FIXTURE_2013_DAU);
    expect(tc.annualPalace?.branch).toBe(tc.taiTuePalace?.branch);
    expect(tc.annualPalace?.branch).toBe("Ngọ");
  });

  it("Nam populates smallLimit fields; TC returns null / empty direction", () => {
    const nam = getEngine("nam-phai")!.calculate(FIXTURE_2013_DAU);
    const tc = getEngine("trung-chau")!.calculate(FIXTURE_2013_DAU);
    expect(nam.smallLimitPalace).not.toBeNull();
    expect(nam.smallLimitStartPalace).not.toBeNull();
    expect(nam.smallLimitDirection).not.toBe("");
    expect(tc.smallLimitPalace).toBeNull();
    expect(tc.smallLimitStartPalace).toBeNull();
    expect(tc.smallLimitDirection).toBe("");
  });
});

describe("school boundaries — Trung Châu trùng bài / signature / majorMutagens", () => {
  it("TC trùng bài fields remain populated; Nam leaves them unset", () => {
    const nam = getEngine("nam-phai")!.calculate(FIXTURE_1990_CANH);
    const tc = getEngine("trung-chau")!.calculate(FIXTURE_1990_CANH);
    const namUnset = nam.palaces.every(
      (p) => p.majorPalaceName == null && p.annualPalaceName == null,
    );
    expect(namUnset).toBe(true);
    expect(tc.palaces.every((p) => typeof p.majorPalaceName === "string")).toBe(
      true,
    );
    expect(tc.palaces.every((p) => typeof p.annualPalaceName === "string")).toBe(
      true,
    );
    expect(tc.palaces[0]!.majorPalaceName).toBeTruthy();
    expect(tc.palaces[0]!.annualPalaceName).toBeTruthy();
  });

  it("TC signature stars remain present; Nam does not place them", () => {
    const nam = getEngine("nam-phai")!.calculate(FIXTURE_1990_CANH);
    const tc = getEngine("trung-chau")!.calculate(FIXTURE_1990_CANH);
    for (const name of [
      "Thiên Vu",
      "Thiên Nguyệt",
      "Âm Sát",
      "Nguyệt Giải",
      "Tướng Tinh",
    ] as const) {
      expect(hasNatalStar(tc, name)).toBe(true);
      expect(hasNatalStar(nam, name)).toBe(false);
    }
  });

  it("majorMutagens: TC emits records + ĐV decoration; Nam main pipeline empty", () => {
    const nam = getEngine("nam-phai")!.calculate(FIXTURE_1990_CANH);
    const tc = getEngine("trung-chau")!.calculate(FIXTURE_1990_CANH);
    expect(nam.majorMutagens ?? []).toEqual([]);
    expect(tc.majorMutagens).toEqual([
      expect.objectContaining({
        source: "major-mutagen",
        mutagen: "Lộc",
        starName: "Thiên Đồng",
      }),
      expect.objectContaining({
        source: "major-mutagen",
        mutagen: "Quyền",
        starName: "Thiên Cơ",
      }),
      expect.objectContaining({
        source: "major-mutagen",
        mutagen: "Khoa",
        starName: "Văn Xương",
      }),
      expect.objectContaining({
        source: "major-mutagen",
        mutagen: "Kỵ",
        starName: "Liêm Trinh",
      }),
    ]);
    expect(hasStarNamed(tc, "ĐV Hóa Lộc")).toBe(true);
    expect(hasStarNamed(tc, "ĐV Hóa Quyền")).toBe(true);
    expect(hasStarNamed(tc, "ĐV Hóa Khoa")).toBe(true);
    expect(hasStarNamed(tc, "ĐV Hóa Kỵ")).toBe(true);
    expect(hasStarNamed(nam, "ĐV Hóa Lộc")).toBe(false);
  });
});

describe("Miếu hãm theo sách của từng phái", () => {
  const brightnessBySeat = (school: "nam-phai" | "trung-chau") => {
    const seen = new Map<string, string>();
    for (let day = 1; day <= 30; day++) {
      for (const birthHour of ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]) {
        const chart = getEngine(school)!.calculate({
          solarDate: `${day}/6/1990`, gender: "male", birthHour, timezone: "7", annualYear: "2026", flowBase: "luu-nien",
        });
        for (const palace of chart.palaces) {
          for (const star of palace.stars ?? []) {
            if (star.brightness) seen.set(`${star.name}@${palace.branch}`, star.brightness);
          }
        }
      }
    }
    return seen;
  };

  // Chép tay từ sách, không lấy từ bảng trong code.
  it.each([
    ["Tử Vi@Thân", "Miếu"], ["Tử Vi@Mùi", "Đắc"], ["Vũ Khúc@Mão", "Đắc"], ["Vũ Khúc@Hợi", "Hãm"],
    ["Thiên Đồng@Dậu", "Hãm"], ["Thiên Cơ@Sửu", "Đắc"], ["Thiên Cơ@Dần", "Hãm"], ["Liêm Trinh@Dần", "Vượng"],
    ["Thiên Phủ@Tỵ", "Đắc"], ["Phá Quân@Dần", "Hãm"], ["Phá Quân@Thìn", "Đắc"],
    ["Văn Khúc@Thìn", "Đắc"], ["Văn Xương@Dậu", "Hãm"],
  ] as const)("Nam Phái: %s là %s", (seat, expected) => {
    expect(brightnessBySeat("nam-phai").get(seat)).toBe(expected);
  });

  // Đọc tay từ bản quét, trừ ba ô cuối theo bài quyết sơ cấp giảng nghĩa.
  it.each([
    ["Tử Vi@Thìn", "Hãm"], ["Thái Dương@Mão", "Miếu"], ["Thái Âm@Dần", "Bình"], ["Thái Âm@Mùi", "Bình"],
    ["Vũ Khúc@Mão", "Hãm"], ["Thiên Đồng@Hợi", "Miếu"], ["Thiên Lương@Thân", "Hãm"], ["Phá Quân@Dần", "Hãm"],
    ["Văn Khúc@Ngọ", "Hãm"], ["Linh Tinh@Tý", "Hãm"],
    ["Cự Môn@Tuất", "Hãm"], ["Phá Quân@Mão", "Hãm"], ["Thiên Phủ@Dậu", "Bình"],
  ] as const)("Trung Châu: %s là %s", (seat, expected) => {
    expect(brightnessBySeat("trung-chau").get(seat)).toBe(expected);
  });

  it.each(["nam-phai", "trung-chau"] as const)("%s: mỗi chính tinh có độ sáng ở cả 12 cung", (school) => {
    const main = ["Tử Vi", "Thiên Cơ", "Thái Dương", "Vũ Khúc", "Thiên Đồng", "Liêm Trinh", "Thiên Phủ",
      "Thái Âm", "Tham Lang", "Cự Môn", "Thiên Tướng", "Thiên Lương", "Thất Sát", "Phá Quân"];
    const seats = [...brightnessBySeat(school).keys()];
    for (const star of main) {
      expect(seats.filter((key) => key.startsWith(`${star}@`))).toHaveLength(12);
    }
  });
});
