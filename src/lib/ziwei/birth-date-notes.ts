/**
 * Ghi chú khi ngày sinh rơi vào chỗ các phái hoặc các bộ lịch không thống nhất.
 * Chỉ mô tả cách lá số đã tính; không thay đổi phép tính.
 */
import type { BirthInput, School } from "@/types/chart";
import { lunarCalendarNote } from "../calendar/lunar-calendar-note";
import { solarToLunar } from "../calendar/lunar-vn";
import { parseZiweiCalculationInput, type RawZiweiFormInput } from "./calculation-input";
import { LEAP_MONTH_RULE } from "./schools/leap-month-policy";

export function birthDateNotes(input: BirthInput, school: School): string[] {
  const parsed = parseZiweiCalculationInput(input as RawZiweiFormInput);
  const { solar, birthHourBranch, timezone } = parsed;
  const notes: string[] = [];
  if (birthHourBranch === "Tý" && input.ziDay === "next") {
    notes.push(`Sinh 23:00–23:59, tính theo ngày hôm sau: ${solar.day}/${solar.month}/${solar.year}.`);
  }
  const calendar = lunarCalendarNote(solar);
  if (calendar) notes.push(`${calendar} Lá số đang dùng UTC${timezone < 0 ? "−" : "+"}${Math.abs(timezone)}.`);
  const lunar = solarToLunar(solar.day, solar.month, solar.year, timezone);
  if (lunar.leap && lunar.day > 15) {
    notes.push(
      LEAP_MONTH_RULE[school] === "split-after-15"
        ? `Sinh sau ngày 15 tháng ${lunar.month} nhuận: Mệnh và các sao theo tháng được an theo tháng ${lunar.month + 1}.`
        : `Sinh sau ngày 15 tháng ${lunar.month} nhuận: lá số đang an theo tháng ${lunar.month}. Nhiều nguồn tính sang tháng ${lunar.month + 1}; nên đối chiếu cả hai.`,
    );
  }
  return notes;
}
