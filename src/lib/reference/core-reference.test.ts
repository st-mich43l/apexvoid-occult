import { describe, expect, it } from "vitest";
import { solarToLunar } from "@/lib/calendar/lunar-vn";
import { OPEN_STARS, VARIANT_STARS, compareBazi, compareLunarCalendar, compareZiwei } from "./core-reference";

/**
 * Các đợt lệch còn lại, đều do một mốc thiên văn rơi cách nửa đêm dưới 60 giây —
 * nhỏ hơn sai số của công thức (~3 phút). Danh sách này chỉ được ngắn đi.
 *  - 1938 (UTC+7): Thu phân 24/9 lúc 00:00:01 quyết định nhuận tháng 7 hay tháng 8;
 *    lịch Việt Nam đã xuất bản cũng ghi khác nhau. Cần thầy duyệt.
 *  - 2057, 2072, 2085: điểm Sóc cách nửa đêm 16–40 giây.
 */
const KNIFE_EDGE = {
  7: ["1938-08-25", "1938-09-24", "2072-12-09", "2085-10-18", "2085-10-19"],
  8: ["2057-09-28", "2057-09-29"],
} as const;

describe("Âm lịch so với lịch thiên văn độc lập, 1900–2100", () => {
  it.each([7, 8] as const)("UTC+%i chỉ lệch ở các mốc sát nửa đêm đã liệt kê", (timeZone) => {
    const { days, runs } = compareLunarCalendar(timeZone);
    expect(days).toBe(73_414);
    expect(runs.map((run) => run.date)).toEqual(KNIFE_EDGE[timeZone]);
  });

  it("Tết Đinh Hợi 2007: Việt Nam 17/2, Trung Quốc 18/2", () => {
    expect(solarToLunar(17, 2, 2007, 7)).toEqual({ day: 1, month: 1, year: 2007, leap: 0 });
    expect(solarToLunar(18, 2, 2007, 8)).toEqual({ day: 1, month: 1, year: 2007, leap: 0 });
  });

  it("tháng 7 Bính Ngọ 2026 bắt đầu 13/8 mà không cần bản vá riêng", () => {
    expect(solarToLunar(12, 8, 2026, 7)).toMatchObject({ day: 30, month: 6 });
    expect(solarToLunar(13, 8, 2026, 7)).toMatchObject({ day: 1, month: 7 });
  });
});

describe.each(["nam-phai", "trung-chau"] as const)("Tử Vi so với iztro: %s", (school) => {
  it("chỉ lệch ở dị bản đã biết và phát hiện còn mở", () => {
    const result = compareZiwei(school);
    expect(result.lunarMismatches).toBe(0);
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
