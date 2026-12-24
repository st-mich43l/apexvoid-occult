/**
 * Trung Châu static school policy (data only).
 * PR #262: APPROVE_MAU_AND_NHAM — Mậu/Nhâm Hóa Khoa corrected to Wang/Zhongzhou
 * candidate targets. Canh Khoa remains Thiên Phủ (intentional lineage retention).
 * Research pack remains non-runtime authority.
 */
import type { BrightnessTable, KhoiVietTable, TuHoaTable } from "./policy-types";

export const TRUNG_CHAU_TU_HOA = {
  Giáp: { Lộc: "Liêm Trinh", Quyền: "Phá Quân", Khoa: "Vũ Khúc", Kỵ: "Thái Dương" },
  Ất: { Lộc: "Thiên Cơ", Quyền: "Thiên Lương", Khoa: "Tử Vi", Kỵ: "Thái Âm" },
  Bính: { Lộc: "Thiên Đồng", Quyền: "Thiên Cơ", Khoa: "Văn Xương", Kỵ: "Liêm Trinh" },
  Đinh: { Lộc: "Thái Âm", Quyền: "Thiên Đồng", Khoa: "Thiên Cơ", Kỵ: "Cự Môn" },
  Mậu: { Lộc: "Tham Lang", Quyền: "Thái Âm", Khoa: "Thái Dương", Kỵ: "Thiên Cơ" },
  Kỷ: { Lộc: "Vũ Khúc", Quyền: "Tham Lang", Khoa: "Thiên Lương", Kỵ: "Văn Khúc" },
  Canh: { Lộc: "Thái Dương", Quyền: "Vũ Khúc", Khoa: "Thiên Phủ", Kỵ: "Thiên Đồng" },
  Tân: { Lộc: "Cự Môn", Quyền: "Thái Dương", Khoa: "Văn Khúc", Kỵ: "Văn Xương" },
  Nhâm: { Lộc: "Thiên Lương", Quyền: "Tử Vi", Khoa: "Thiên Phủ", Kỵ: "Vũ Khúc" },
  Quý: { Lộc: "Phá Quân", Quyền: "Cự Môn", Khoa: "Thái Âm", Kỵ: "Tham Lang" },
} as const satisfies TuHoaTable;

export const TRUNG_CHAU_KHOI_VIET = {
  Giáp: ["Sửu", "Mùi"],
  Ất: ["Tý", "Thân"],
  Bính: ["Hợi", "Dậu"],
  Đinh: ["Hợi", "Dậu"],
  Mậu: ["Sửu", "Mùi"],
  Kỷ: ["Tý", "Thân"],
  Canh: ["Sửu", "Mùi"],
  Tân: ["Ngọ", "Dần"],
  Nhâm: ["Mão", "Tỵ"],
  Quý: ["Mão", "Tỵ"],
} as const satisfies KhoiVietTable;

/**
 * Miếu hãm theo Vương Đình Chi, Trung Châu phái Tử Vi Đẩu Số thâm tạo giảng nghĩa,
 * chương "Tinh diệu miếu hãm" (bản quét: xuanmen.com.cn/archives/99.html).
 *
 * Sách dùng miếu, vượng, bình, nhàn, hãm. Bình và nhàn "ảnh hưởng không lớn" nên cùng
 * ghi "Bình"; hai ô "địa" (Tham Lang tại Mão, Thiên Lương tại Dậu) cũng vậy vì sách
 * giải thích bình cung tức là đắc địa. Phái này không có mức "Đắc" riêng.
 *
 * Ba ô không theo bản quét vì trái với bài quyết của chính tác giả trong sơ cấp giảng
 * nghĩa (CẦN THẦY DUYỆT):
 * - Cự Môn tại Tuất: bản quét "vượng"; quyết "Thìn Tuất là hung" → Hãm.
 * - Phá Quân tại Mão: bản quét "vượng"; quyết kỵ Mão Dậu → Hãm.
 * - Thiên Phủ tại Dậu: bản quét "hãm"; quyết "Thiên Phủ không có hãm địa" → Bình.
 */
export const TRUNG_CHAU_BRIGHTNESS = {
  "Tử Vi": { Miếu: ["Dần", "Ngọ", "Mùi", "Sửu"], Vượng: ["Mão", "Tỵ", "Thân", "Hợi"], Bình: ["Dậu", "Tuất", "Tý"], Hãm: ["Thìn"] },
  "Thiên Cơ": { Miếu: ["Thìn", "Ngọ", "Tuất", "Tý"], Vượng: ["Dần", "Mão", "Dậu"], Bình: ["Tỵ", "Thân", "Hợi"], Hãm: ["Mùi", "Sửu"] },
  "Thái Dương": { Miếu: ["Mão", "Ngọ"], Vượng: ["Dần", "Thìn", "Tỵ"], Bình: ["Mùi", "Thân", "Dậu"], Hãm: ["Tuất", "Hợi", "Tý", "Sửu"] },
  "Vũ Khúc": { Miếu: ["Thìn", "Mùi", "Tuất", "Sửu"], Vượng: ["Ngọ", "Dậu", "Tý"], Bình: ["Dần", "Tỵ", "Thân", "Hợi"], Hãm: ["Mão"] },
  "Thiên Đồng": { Miếu: ["Mão", "Tỵ", "Hợi"], Vượng: ["Thân", "Tý"], Bình: ["Dần", "Thìn", "Dậu", "Tuất"], Hãm: ["Ngọ", "Mùi", "Sửu"] },
  "Liêm Trinh": { Miếu: ["Dần", "Mùi", "Thân"], Vượng: ["Thìn", "Tuất", "Sửu"], Bình: ["Mão", "Ngọ", "Dậu", "Tý"], Hãm: ["Tỵ", "Hợi"] },
  "Thiên Phủ": { Miếu: ["Dần", "Thìn", "Mùi", "Tuất", "Tý", "Sửu"], Vượng: ["Ngọ", "Hợi"], Bình: ["Mão", "Tỵ", "Thân", "Dậu"] },
  "Thái Âm": { Miếu: ["Hợi", "Tý", "Sửu"], Vượng: ["Dậu", "Tuất"], Bình: ["Dần", "Thìn", "Mùi", "Thân"], Hãm: ["Mão", "Tỵ", "Ngọ"] },
  "Tham Lang": { Miếu: ["Thìn", "Mùi", "Tuất", "Sửu"], Vượng: ["Ngọ", "Tý"], Bình: ["Dần", "Mão", "Thân", "Dậu"], Hãm: ["Tỵ", "Hợi"] },
  "Cự Môn": { Miếu: ["Dần", "Mão", "Thân", "Dậu"], Vượng: ["Ngọ", "Hợi", "Tý", "Sửu"], Bình: ["Thìn", "Tỵ"], Hãm: ["Mùi", "Tuất"] },
  "Thiên Tướng": { Miếu: ["Dần", "Thân", "Tý", "Sửu"], Vượng: ["Thìn", "Ngọ"], Bình: ["Tỵ", "Mùi", "Tuất", "Hợi"], Hãm: ["Mão", "Dậu"] },
  "Thiên Lương": { Miếu: ["Dần", "Mão", "Ngọ", "Tý"], Vượng: ["Thìn", "Mùi", "Tuất", "Sửu"], Bình: ["Dậu"], Hãm: ["Tỵ", "Thân", "Hợi"] },
  "Thất Sát": { Miếu: ["Dần", "Thân", "Tuất", "Sửu"], Vượng: ["Thìn", "Ngọ", "Mùi", "Tý"], Bình: ["Tỵ", "Dậu", "Hợi"], Hãm: ["Mão"] },
  "Phá Quân": { Miếu: ["Ngọ", "Mùi", "Tý"], Vượng: ["Thìn", "Tuất", "Sửu"], Bình: ["Tỵ", "Hợi"], Hãm: ["Dần", "Mão", "Thân", "Dậu"] },
  "Văn Xương": { Miếu: ["Tỵ", "Dậu", "Sửu"], Vượng: ["Thìn", "Thân", "Hợi", "Tý"], Bình: ["Mão", "Mùi"], Hãm: ["Dần", "Ngọ", "Tuất"] },
  "Văn Khúc": { Miếu: ["Thìn", "Tỵ", "Dậu", "Tý", "Sửu"], Vượng: ["Mão", "Mùi", "Hợi"], Bình: ["Dần", "Thân"], Hãm: ["Ngọ", "Tuất"] },
  "Hỏa Tinh": { Miếu: ["Dần", "Ngọ", "Tuất"], Vượng: ["Tỵ", "Sửu"], Bình: ["Mão", "Thìn", "Mùi", "Hợi", "Tý"], Hãm: ["Thân", "Dậu"] },
  "Linh Tinh": { Miếu: ["Dần", "Mão", "Ngọ", "Tuất", "Hợi"], Vượng: ["Thìn", "Tỵ", "Mùi", "Thân"], Hãm: ["Dậu", "Tý", "Sửu"] },
} as const satisfies BrightnessTable;
