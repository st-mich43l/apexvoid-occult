
import type { MonthlyFlowV02ReasonCode } from "@/lib/ziwei/analysis/modules/monthly-flow/v0.2/types";

/** Thiếu thật: engine không tra được một dữ kiện của lá số. */
const DATA_GAP_VI: Partial<Record<MonthlyFlowV02ReasonCode, string>> = {
  "annual-baseline-unavailable": "Thiếu điểm nền của năm",
  "annual-baseline-invalid": "Điểm nền của năm không hợp lệ",
  "canonical-context-unavailable": "Bối cảnh lưu niên không hợp lệ",
  "focus-palace-unavailable": "Không tìm thấy cung tháng",
  "palace-element-policy-unavailable": "Không tra được nạp âm của cung hoặc bản mệnh",
  "dau-quan-anchor-unavailable": "Không tìm thấy cung Đẩu Quân",
  "monthly-transformation-target-unresolved": "Không tìm thấy sao nhận Tứ Hóa",
  "monthly-transformation-target-ambiguous": "Sao nhận Tứ Hóa xuất hiện ở nhiều cung",
  "annual-head-unavailable": "Thiếu Lưu Thái Tuế",
  "invalid-provenance": "Nguồn dữ liệu không hợp lệ",
};

/** Đủ dữ kiện, nhưng quy tắc chưa được duyệt nên chưa tính vào điểm. */
const UNSCORED_RULE_VI: Partial<Record<MonthlyFlowV02ReasonCode, string>> = {
  "palace-element-policy-partial": "Ngũ hành cung tháng so với bản mệnh",
  "palace-main-star-policy-partial": "Cung tháng vô chính diệu: sao mượn từ cung xung chiếu",
  "ji-collision-policy-pending": "Hóa Kỵ của tháng gặp Hóa Kỵ gốc hoặc Hóa Kỵ năm",
};

/** @public Giao diện SvelteKit dùng hàm này. */
export function monthlyScoreNotes(codes: readonly MonthlyFlowV02ReasonCode[]): { gaps: string[]; unscored: string[] } {
  const pick = (labels: Partial<Record<MonthlyFlowV02ReasonCode, string>>) =>
    codes.flatMap((code) => labels[code] ?? []);
  return { gaps: pick(DATA_GAP_VI), unscored: pick(UNSCORED_RULE_VI) };
}

export function formatMonthShortLabel(lunarMonth: number, isLeapMonth: boolean): string {
  return isLeapMonth ? `Th.${lunarMonth} nhuận` : `Th.${lunarMonth}`;
}

export function formatMonthViewLabel(lunarMonth: number, isLeapMonth: boolean): string {
  return isLeapMonth
    ? `Tháng ${lunarMonth} nhuận âm lịch`
    : `Tháng ${lunarMonth} âm lịch`;
}
