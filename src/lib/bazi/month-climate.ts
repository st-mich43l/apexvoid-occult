/**
 * Điều Hậu theo Can ngày × chi tháng.
 * Nguồn: *Cùng Thông Bảo Giám* (窮通寶鑑, 欄江網), đối chiếu hai bản:
 * - bảng tổng hợp lưu hành: https://knowyourbazi.com/zh-hans/qiongtong/ (dữ liệu dưới đây);
 * - toàn văn: https://www.ncc.com.tw/fate/paleo/bg/bg_11.htm (rút Can được nêu trước tiên).
 * Can đứng đầu là ưu tiên. Ô mà hai bản nêu hành khác nhau nằm trong `DISPUTED_FIRST`.
 * Toàn văn không có đoạn riêng cho Ất sinh tháng Sửu.
 */
const MONTHS = ["Dần", "Mão", "Thìn", "Tị", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu"];

const TABLE: Record<string, string> = {
  Giáp: "Bính Quý | Canh Bính Đinh Mậu Kỷ | Canh Đinh Nhâm | Quý Đinh Canh | Quý Đinh Canh | Đinh Canh Quý | Canh Đinh Nhâm | Đinh Bính Canh | Canh Giáp Đinh Nhâm Quý | Canh Đinh Bính Mậu | Đinh Canh Bính | Đinh Canh Bính",
  Ất: "Bính Quý | Bính Quý | Quý Bính Mậu | Quý | Quý Bính | Quý Bính | Bính Quý Kỷ | Quý Bính Đinh | Quý Tân | Bính Mậu | Bính | Bính",
  Bính: "Nhâm Canh | Nhâm Kỷ | Nhâm Giáp | Nhâm Quý Canh | Nhâm Canh | Nhâm Canh | Nhâm Mậu | Nhâm Quý | Giáp Nhâm | Giáp Mậu Canh Nhâm | Nhâm Mậu Kỷ | Nhâm Giáp",
  Đinh: "Giáp Canh | Canh Giáp | Giáp Canh | Giáp Canh | Nhâm Canh Quý | Giáp Nhâm Canh | Giáp Canh Bính Mậu | Giáp Canh Bính Mậu | Giáp Canh Mậu | Giáp Canh | Giáp Canh | Giáp Canh",
  Mậu: "Bính Giáp Quý | Bính Giáp Quý | Giáp Bính Quý | Giáp Bính Quý | Nhâm Giáp Bính | Quý Bính Giáp | Bính Quý Giáp | Bính Quý | Giáp Bính Quý | Giáp Bính | Bính Giáp | Bính Giáp",
  Kỷ: "Bính Canh Giáp | Giáp Quý Bính | Bính Quý Giáp | Quý Bính | Quý Bính | Quý Bính | Bính Quý | Bính Quý | Giáp Bính Quý | Bính Giáp Mậu | Bính Giáp Mậu | Bính Giáp Mậu",
  Canh: "Mậu Giáp Nhâm Bính Đinh | Đinh Giáp Canh Bính | Giáp Đinh Nhâm Quý | Nhâm Mậu Bính Đinh | Nhâm Quý | Đinh Giáp | Đinh Giáp | Đinh Giáp Bính | Giáp Nhâm | Đinh Bính | Đinh Giáp Bính | Bính Đinh Giáp",
  Tân: "Kỷ Nhâm Canh | Nhâm Giáp | Nhâm Giáp | Nhâm Giáp Quý | Nhâm Kỷ Quý | Nhâm Canh Giáp | Nhâm Giáp Mậu | Nhâm Giáp | Nhâm Giáp | Nhâm Bính | Bính Mậu Nhâm Giáp | Bính Nhâm Mậu Kỷ",
  Nhâm: "Canh Bính Mậu | Mậu Tân Canh | Giáp Canh | Nhâm Tân Canh Quý | Quý Canh Tân | Tân Giáp | Mậu Đinh | Giáp Canh | Giáp Bính | Mậu Bính Canh | Mậu Bính | Bính Đinh Giáp",
  Quý: "Tân Bính | Canh Tân | Bính Tân Giáp | Tân | Canh Tân Nhâm Quý | Canh Tân Nhâm Quý | Đinh | Tân Bính | Tân Giáp Nhâm Quý | Canh Tân Mậu Đinh | Bính Tân | Bính Đinh",
};

/** Ô tranh chấp: Can mà toàn văn nêu trước, khác hành với bảng tổng hợp. */
const DISPUTED_FIRST: Record<string, string> = {
  "Giáp-Thân": "Đinh",
  "Giáp-Tuất": "Đinh",
  "Giáp-Sửu": "Canh",
  "Ất-Thân": "Kỷ",
  "Bính-Hợi": "Canh",
  "Đinh-Dần": "Canh",
  "Kỷ-Thân": "Quý",
  "Kỷ-Dậu": "Quý",
  "Kỷ-Tuất": "Quý",
  "Kỷ-Hợi": "Mậu",
  "Canh-Dần": "Bính",
};

export interface MonthClimate {
  /** Can theo thứ tự ưu tiên. */
  stems: string[];
  /** Can ưu tiên theo toàn văn khi hai bản không thống nhất; null khi khớp. */
  disputedFirst: string | null;
}

export function getMonthClimate(dayStem: string, monthBranch: string): MonthClimate | null {
  const cell = TABLE[dayStem]?.split(" | ")[MONTHS.indexOf(monthBranch)];
  if (!cell) return null;
  return { stems: cell.split(" "), disputedFirst: DISPUTED_FIRST[`${dayStem}-${monthBranch}`] ?? null };
}
