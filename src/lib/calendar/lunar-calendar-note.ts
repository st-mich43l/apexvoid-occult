import { solarToLunar, type LunarDate } from "./lunar-vn";

const lunarText = (d: LunarDate) => `${d.day}/${d.month}${d.leap ? " nhuận" : ""}/${d.year}`;

/**
 * Lịch âm in tại Việt Nam theo UTC+8 đến hết 1967 (cả nước) và đến 1975 (miền Nam);
 * miền Bắc theo UTC+7 từ 1968. Nguồn: Hồ Ngọc Đức, «Âm lịch Việt Nam qua các thời kỳ lịch sử».
 * Trả về null khi hai lịch cho cùng ngày âm hoặc ngày sinh từ 1976 trở đi.
 */
export function lunarCalendarNote(solar: { year: number; month: number; day: number }): string | null {
  if (solar.year > 1975) return null;
  const at7 = lunarText(solarToLunar(solar.day, solar.month, solar.year, 7));
  const at8 = lunarText(solarToLunar(solar.day, solar.month, solar.year, 8));
  if (at7 === at8) return null;
  const used = solar.year < 1968
    ? "Lịch in tại Việt Nam khi đó theo UTC+8"
    : "Khi đó miền Bắc theo UTC+7, miền Nam theo UTC+8";
  return `Ngày này âm lịch khác nhau theo múi giờ: ${at7} (UTC+7) hoặc ${at8} (UTC+8). ${used}.`;
}
