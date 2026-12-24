/**
 * Tháng dùng để an Mệnh, Thân và các sao theo tháng khi sinh vào tháng nhuận.
 *
 * - "split-after-15": ngày 1–15 thuộc tháng trước, từ ngày 16 thuộc tháng sau.
 *   Trung Châu: Vương Đình Chi, *Trung Châu phái Tử Vi Đẩu Số sơ cấp giảng nghĩa*, mục
 *   «Nhuận nguyệt thôi toán pháp»; cùng ý trong *Vương Đình Chi đàm tinh*
 *   (https://www.xuanmen.com.cn/archives/1105.html).
 * - "same-month": giữ số tháng nhuận.
 *   Nam Phái: phần an sao *Tử Vi Đẩu Số Tân Biên* không nêu tháng nhuận, nên giữ hành vi
 *   hiện hành cho tới khi thầy duyệt.
 */
import type { School } from "@/types/chart";
import { adjustedLunarMonth } from "../calculation/shared-temporal";

export type LeapMonthRule = "same-month" | "split-after-15";

export const LEAP_MONTH_RULE: Readonly<Record<School, LeapMonthRule>> = {
  "nam-phai": "same-month",
  "trung-chau": "split-after-15",
};

/** Tháng an sao bản mệnh. Trong 1900–2100 không có tháng 12 nhuận nên kết quả luôn là 1–12. */
export function natalLunarMonth(school: School, lunar: { month: number; day: number; leap: number }): number {
  return LEAP_MONTH_RULE[school] === "split-after-15"
    ? adjustedLunarMonth(lunar.month, lunar.day, lunar.leap)
    : lunar.month;
}
