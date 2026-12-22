import { describe, expect, it } from "vitest";
import { OPEN_STARS, VARIANT_STARS, compareBazi, compareLunarCalendar, compareZiwei } from "./core-reference";

const total = (timeZone: 7 | 8) => compareLunarCalendar(timeZone).runs.reduce((sum, run) => sum + run.days, 0);

describe("Âm lịch so với lịch thiên văn độc lập, 1900–2100", () => {
  // CÒN MỞ: sai dấu trong công thức Sóc. Con số này chỉ được giảm.
  it("ghi lại số ngày lệch hiện tại", () => {
    expect(total(7)).toBe(1528);
    expect(total(8)).toBe(1414);
  });
});

describe.each(["nam-phai", "trung-chau"] as const)("Tử Vi so với iztro: %s", (school) => {
  it("chỉ lệch ở dị bản đã biết và phát hiện còn mở", () => {
    const result = compareZiwei(school);
    expect(result.compared).toBeGreaterThan(200);
    expect(result.fortuneMismatches).toBe(0);
    expect(Object.keys(result.stars).sort()).toEqual([...OPEN_STARS[school], ...VARIANT_STARS[school]].sort());
  });
});

describe("Bát Tự so với lunar-typescript", () => {
  it("khớp Tứ Trụ và Thai Nguyên; Mệnh Cung và tàng can Tị còn mở", () => {
    const result = compareBazi();
    expect(result.pillars).toBe(0);
    expect(result.conception).toBe(0);
    expect(result.lifePalace).toBe(result.compared); // CÒN MỞ: lệch 100%
    expect(result.hiddenStemOrder).toEqual(["Tị"]); // CÒN MỞ
  });
});
