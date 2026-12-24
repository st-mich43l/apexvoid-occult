/**
 * Nam Phái static school policy (data only).
 * Current released behavior — not a doctrine certification.
 * ERQ-005 (Canh Tứ Hóa Khoa) remains unresolved by expert review.
 */
import type { BrightnessTable, KhoiVietTable, TuHoaTable } from "./policy-types";

export const NAM_PHAI_TU_HOA = {
  Giáp: { Lộc: "Liêm Trinh", Quyền: "Phá Quân", Khoa: "Vũ Khúc", Kỵ: "Thái Dương" },
  Ất: { Lộc: "Thiên Cơ", Quyền: "Thiên Lương", Khoa: "Tử Vi", Kỵ: "Thái Âm" },
  Bính: { Lộc: "Thiên Đồng", Quyền: "Thiên Cơ", Khoa: "Văn Xương", Kỵ: "Liêm Trinh" },
  Đinh: { Lộc: "Thái Âm", Quyền: "Thiên Đồng", Khoa: "Thiên Cơ", Kỵ: "Cự Môn" },
  Mậu: { Lộc: "Tham Lang", Quyền: "Thái Âm", Khoa: "Hữu Bật", Kỵ: "Thiên Cơ" },
  Kỷ: { Lộc: "Vũ Khúc", Quyền: "Tham Lang", Khoa: "Thiên Lương", Kỵ: "Văn Khúc" },
  Canh: { Lộc: "Thái Dương", Quyền: "Vũ Khúc", Khoa: "Thái Âm", Kỵ: "Thiên Đồng" },
  Tân: { Lộc: "Cự Môn", Quyền: "Thái Dương", Khoa: "Văn Khúc", Kỵ: "Văn Xương" },
  Nhâm: { Lộc: "Thiên Lương", Quyền: "Tử Vi", Khoa: "Tả Phụ", Kỵ: "Vũ Khúc" },
  Quý: { Lộc: "Phá Quân", Quyền: "Cự Môn", Khoa: "Thái Âm", Kỵ: "Tham Lang" },
} as const satisfies TuHoaTable;

export const NAM_PHAI_KHOI_VIET = {
  Giáp: ["Sửu", "Mùi"],
  Ất: ["Tý", "Thân"],
  Bính: ["Hợi", "Dậu"],
  Đinh: ["Hợi", "Dậu"],
  Mậu: ["Sửu", "Mùi"],
  Kỷ: ["Tý", "Thân"],
  Canh: ["Ngọ", "Dần"],
  Tân: ["Ngọ", "Dần"],
  Nhâm: ["Mão", "Tỵ"],
  Quý: ["Mão", "Tỵ"],
} as const satisfies KhoiVietTable;

/**
 * Miếu hãm theo Tử Vi Đẩu Số Tân Biên, phần 3 (bản chép điện tử; số trang theo bản đó).
 * Sách ghi đủ 12 cung cho 14 chính tinh. "Bình" là "bình hòa" trong sách.
 * Hỏa, Linh, Xương, Khúc: sách chỉ liệt kê các cung đắc địa. Các cung còn lại ghi
 * "Hãm" là SUY LUẬN, vì sách chỉ phân bốn sao này thành đắc địa và hãm địa.
 */
export const NAM_PHAI_BRIGHTNESS = {
  // 3.1, tr. 33
  "Tử Vi": { Miếu: ["Tỵ", "Ngọ", "Dần", "Thân"], Vượng: ["Thìn", "Tuất"], Đắc: ["Sửu", "Mùi"], Bình: ["Hợi", "Tý", "Mão", "Dậu"] },
  // 3.2, tr. 34
  "Liêm Trinh": { Miếu: ["Thìn", "Tuất"], Vượng: ["Tý", "Ngọ", "Dần", "Thân"], Đắc: ["Sửu", "Mùi"], Hãm: ["Tỵ", "Hợi", "Mão", "Dậu"] },
  // 3.3, tr. 34
  "Thiên Đồng": { Miếu: ["Dần", "Thân"], Vượng: ["Tý"], Đắc: ["Mão", "Tỵ", "Hợi"], Hãm: ["Ngọ", "Dậu", "Thìn", "Tuất", "Sửu", "Mùi"] },
  // 3.4, tr. 34
  "Vũ Khúc": { Miếu: ["Thìn", "Tuất", "Sửu", "Mùi"], Vượng: ["Dần", "Thân", "Tý", "Ngọ"], Đắc: ["Mão", "Dậu"], Hãm: ["Tỵ", "Hợi"] },
  // 3.5, tr. 35
  "Thái Dương": { Miếu: ["Tỵ", "Ngọ"], Vượng: ["Dần", "Mão", "Thìn"], Đắc: ["Sửu", "Mùi"], Hãm: ["Thân", "Dậu", "Tuất", "Hợi", "Tý"] },
  // 3.6, tr. 35
  "Thiên Cơ": { Miếu: ["Thìn", "Tuất", "Mão", "Dậu"], Vượng: ["Tỵ", "Thân"], Đắc: ["Tý", "Ngọ", "Sửu", "Mùi"], Hãm: ["Dần", "Hợi"] },
  // 3.7, tr. 36
  "Thiên Phủ": { Miếu: ["Dần", "Thân", "Tý", "Ngọ"], Vượng: ["Thìn", "Tuất"], Đắc: ["Tỵ", "Hợi", "Mùi"], Bình: ["Mão", "Dậu", "Sửu"] },
  // 3.8, tr. 36
  "Thái Âm": { Miếu: ["Dậu", "Tuất", "Hợi"], Vượng: ["Thân", "Tý"], Đắc: ["Sửu", "Mùi"], Hãm: ["Dần", "Mão", "Thìn", "Tỵ", "Ngọ"] },
  // 3.9, tr. 37
  "Tham Lang": { Miếu: ["Sửu", "Mùi"], Vượng: ["Thìn", "Tuất"], Đắc: ["Dần", "Thân"], Hãm: ["Tỵ", "Hợi", "Tý", "Ngọ", "Mão", "Dậu"] },
  // 3.10, tr. 37
  "Cự Môn": { Miếu: ["Mão", "Dậu"], Vượng: ["Tý", "Ngọ", "Dần"], Đắc: ["Thân", "Hợi"], Hãm: ["Thìn", "Tuất", "Sửu", "Mùi", "Tỵ"] },
  // 3.11, tr. 37
  "Thiên Tướng": { Miếu: ["Dần", "Thân"], Vượng: ["Thìn", "Tuất", "Tý", "Ngọ"], Đắc: ["Sửu", "Mùi", "Tỵ", "Hợi"], Hãm: ["Mão", "Dậu"] },
  // 3.12, tr. 38
  "Thiên Lương": { Miếu: ["Ngọ", "Thìn", "Tuất"], Vượng: ["Tý", "Mão", "Dần", "Thân"], Đắc: ["Sửu", "Mùi"], Hãm: ["Dậu", "Tỵ", "Hợi"] },
  // 3.13, tr. 38
  "Thất Sát": { Miếu: ["Dần", "Thân", "Tý", "Ngọ"], Vượng: ["Tỵ", "Hợi"], Đắc: ["Sửu", "Mùi"], Hãm: ["Mão", "Dậu", "Thìn", "Tuất"] },
  // 3.14, tr. 38
  "Phá Quân": { Miếu: ["Tý", "Ngọ"], Vượng: ["Sửu", "Mùi"], Đắc: ["Thìn", "Tuất"], Hãm: ["Mão", "Dậu", "Dần", "Thân", "Tỵ", "Hợi"] },
  // 3.17, tr. 39
  "Văn Xương": { Đắc: ["Thìn", "Tuất", "Sửu", "Mùi", "Tỵ", "Hợi"], Hãm: ["Dần", "Mão", "Ngọ", "Thân", "Dậu", "Tý"] },
  "Văn Khúc": { Đắc: ["Thìn", "Tuất", "Sửu", "Mùi", "Tỵ", "Hợi"], Hãm: ["Dần", "Mão", "Ngọ", "Thân", "Dậu", "Tý"] },
  // 3.16, tr. 39
  "Hỏa Tinh": { Đắc: ["Dần", "Mão", "Thìn", "Tỵ", "Ngọ"], Hãm: ["Mùi", "Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu"] },
  "Linh Tinh": { Đắc: ["Dần", "Mão", "Thìn", "Tỵ", "Ngọ"], Hãm: ["Mùi", "Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu"] },
} as const satisfies BrightnessTable;
