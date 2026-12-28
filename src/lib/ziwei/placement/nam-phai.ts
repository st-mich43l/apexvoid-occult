/**
 * Luật an sao Nam Phái, đối chiếu Vân Đằng Thái Thứ Lang, Tử Vi Đẩu Số Tân Biên, phần an sao
 * (bản chép điện tử, có chỗ chép lỗi cột). Đổi luật thì đổi ở đây và ghi lại nguồn.
 */
import { DOCTOR_CYCLE, MAIN_OFFSETS, TAI_TUE_CYCLE, TIANFU_OFFSETS } from "../calculation/shared-primitives";
import { NAM_PHAI_KHOI_VIET } from "../schools/nam-phai-policy";
import { HOA_START, khoiViet, LINH_START, PLACE } from "./common";
import type { PlacementRule, RuleSource } from "./types";

const book = (section: string): RuleSource => ({ ref: "tan-bien", section, status: "khop" });
const differs = (section: string, note: string): RuleSource => ({ ref: "tan-bien", section, status: "khac", note });
const partly = (section: string, note: string): RuleSource => ({ ref: "tan-bien", section, status: "mot-phan", note });
const mainStar = (section: string, shift: number): RuleSource => shift === 0
  ? partly(section, "Bảng khởi theo cục và ngày sinh không đọc được trong bản chép; đã đối chiếu với thư viện iztro.")
  : book(section);
/** Phần an sao và phần vận hạn đọc được của sách không có danh sách sao lưu niên. */
const ANNUAL: RuleSource = { status: "chua-co", note: "Cách an như sao gốc, tính theo can chi năm xem." };

/** Chính tinh an trước, vì thứ tự sao trong cung là một phần của dữ liệu lá số. */
export const NAM_PHAI_MAIN_STARS: readonly PlacementRule[] = [
  ...MAIN_OFFSETS.map(([star, shift]) => ({
    star, layer: "major", place: { from: { anchor: "Tử Vi" }, shift }, source: mainStar("8.1", shift) }) as const),
  ...TIANFU_OFFSETS.map(([star, shift]) => ({
    star, layer: "major", place: { from: { anchor: "Thiên Phủ" }, shift }, source: mainStar("8.2", shift) }) as const),
];

export const NAM_PHAI_RULES: readonly PlacementRule[] = [
  { star: "Tả Phụ", layer: "helper", place: PLACE.taPhu, source: book("8.7") },
  { star: "Hữu Bật", layer: "helper", place: PLACE.huuBat, source: book("8.7") },
  { star: "Văn Xương", layer: "helper", place: PLACE.vanXuong, source: book("8.8") },
  { star: "Văn Khúc", layer: "helper", place: PLACE.vanKhuc, source: book("8.8") },
  { star: "Thiên Hình", layer: "harm", place: PLACE.thienHinh, source: book("8.15") },
  { star: "Thiên Riêu", layer: "romance", place: PLACE.thienRieu, source: book("8.15") },
  { star: "Thiên Y", layer: "helper", place: PLACE.thienRieu, source: book("8.15") },
  { star: "Thiên Giải", layer: "helper", place: { from: "Thân", count: { month: 1 } }, source: book("8.18") },
  { star: "Địa Giải", layer: "helper", place: { from: "Mùi", count: { month: 1 } }, source: book("8.18") },
  { star: "Giải Thần", layer: "helper", place: PLACE.phuongCac, source: book("8.18") },
  { star: "Địa Không", layer: "harm", place: PLACE.diaKhong, source: book("8.6.2") },
  { star: "Địa Kiếp", layer: "harm", place: PLACE.diaKiep, source: book("8.6.2") },
  { star: "Thai Phụ", layer: "helper", place: PLACE.thaiPhu, source: book("8.19") },
  { star: "Phong Cáo", layer: "helper", place: PLACE.phongCao, source: book("8.19") },
  { star: "Tam Thai", layer: "helper", place: PLACE.tamThai, source: book("8.12") },
  { star: "Bát Tọa", layer: "helper", place: PLACE.batToa, source: book("8.12") },
  { star: "Ân Quang", layer: "helper", place: PLACE.anQuang, source: book("8.13") },
  { star: "Thiên Quý", layer: "helper", place: { from: "Thìn", count: { hour: 1, day: -1 }, shift: 1 }, source: book("8.13") },
  { star: "Hỏa Tinh", layer: "harm", place: { from: HOA_START, count: { hour: "theo" } },
    source: partly("8.6.3", "Chiều đếm và ba nhóm tuổi khớp. Nhóm Hợi Mão Mùi: bản chép lỗi cột đọc ra Dần; đang dùng Dậu, trùng với Vương Đình Chi mục 13.") },
  { star: "Linh Tinh", layer: "harm", place: { from: LINH_START, count: { hour: "nguoc" } }, source: book("8.6.3") },

  { star: "Thiên Khôi", layer: "helper", place: khoiViet(NAM_PHAI_KHOI_VIET, 0), source: book("8.10") },
  { star: "Thiên Việt", layer: "helper", place: khoiViet(NAM_PHAI_KHOI_VIET, 1), source: book("8.10") },
  { star: "Thiên Quan", layer: "helper", place: PLACE.thienQuan, source: book("8.24") },
  { star: "Thiên Phúc", layer: "helper", place: PLACE.thienPhuc, source: book("8.24") },
  { star: "Thiên Trù", layer: "helper", place: PLACE.thienTru,
    source: differs("8.32", "Tuổi Quý: sách ghi Tuất, đang an Hợi (Hợi trùng bài quyết chữ Hán trong thư viện iztro). Chín can còn lại khớp.") },
  { star: "Quốc Ấn", layer: "helper", place: { ...PLACE.locTon, shift: 8 }, source: book("8.17") },
  { star: "Đường Phù", layer: "helper", place: { ...PLACE.locTon, shift: 5 }, source: book("8.17") },
  { star: "Lưu Hà", layer: "harm", place: PLACE.luuHa,
    source: differs("8.31", "Tuổi Đinh: sách ghi Thìn (có cả ví dụ), đang an Thân. Tuổi Canh: sách ghi Thân, đang an Thìn. Tám can còn lại khớp.") },

  { star: "Lộc Tồn", layer: "wealth", place: PLACE.locTon, source: book("8.4") },
  { star: "Kình Dương", layer: "tough", place: PLACE.kinhDuong, source: book("8.6.1") },
  { star: "Đà La", layer: "tough", place: PLACE.daLa, source: book("8.6.1") },
  { ring: "Bác Sĩ", names: DOCTOR_CYCLE, layer: "cycle", place: PLACE.locTon, step: "theo", source: book("8.4") },

  { ring: "Thái Tuế", names: TAI_TUE_CYCLE, layer: "cycle", place: PLACE.thaiTue, step: 1, source: book("8.3") },
  { star: "Thiên Mã", layer: "move", place: PLACE.thienMa, source: book("8.27") },
  { star: "Hoa Cái", layer: "cycle", place: PLACE.hoaCai, source: book("8.30") },
  { star: "Đào Hoa", layer: "romance", place: PLACE.daoHoa, source: book("8.26") },
  { star: "Thiên Không", layer: "void", place: PLACE.thienKhong, source: book("8.36") },
  { star: "Kiếp Sát", layer: "harm", place: PLACE.kiepSat, source: book("8.28") },
  { star: "Hồng Loan", layer: "romance", place: PLACE.hongLoan, source: book("8.16") },
  { star: "Thiên Hỷ", layer: "romance", place: PLACE.thienHy, source: book("8.16") },
  { star: "Thiên Khốc", layer: "harm", place: PLACE.thienKhoc, source: book("8.11") },
  { star: "Thiên Hư", layer: "harm", place: PLACE.thienHu, source: book("8.11") },
  { star: "Cô Thần", layer: "harm", place: PLACE.coThan, source: book("8.25") },
  { star: "Quả Tú", layer: "harm", place: PLACE.quaTu, source: book("8.25") },
  { star: "Thiên Đức", layer: "helper", place: PLACE.thienDuc, source: book("8.14") },
  { star: "Nguyệt Đức", layer: "helper", place: PLACE.nguyetDuc, source: book("8.14") },
  { star: "Long Trì", layer: "helper", place: PLACE.longTri, source: book("8.9") },
  { star: "Phượng Các", layer: "helper", place: PLACE.phuongCac, source: book("8.9") },
  { star: "Phá Toái", layer: "harm", place: PLACE.phaToai, source: book("8.29") },

  { star: "Thiên Tài", layer: "cycle", place: PLACE.thienTai, source: book("8.20") },
  { star: "Thiên Thọ", layer: "cycle", place: PLACE.thienTho, source: book("8.20") },
  { star: "Đẩu Quân", layer: "harm", place: PLACE.dauQuan, source: book("8.35") },
  { void: "Tuần", layer: "void", source: book("8.37.1") },
  { void: "Triệt", layer: "void", source: book("8.37.2") },
  { star: "Thiên La", layer: "void", place: { from: "Thìn" }, source: book("8.22") },
  { star: "Địa Võng", layer: "void", place: { from: "Tuất" }, source: book("8.22") },
  { star: "Thiên Sứ", layer: "harm", place: { from: { palace: "Tật Ách" } }, source: book("8.21") },
  { star: "Thiên Thương", layer: "harm", place: { from: { palace: "Nô Bộc" } }, source: book("8.21") },

  { star: "Thiên Khôi", annual: true, layer: "annual", place: khoiViet(NAM_PHAI_KHOI_VIET, 0), source: ANNUAL },
  { star: "Thiên Việt", annual: true, layer: "annual", place: khoiViet(NAM_PHAI_KHOI_VIET, 1), source: ANNUAL },
  { star: "Văn Xương", annual: true, layer: "annual", place: PLACE.luuVanXuong,
    source: partly("8.33", "Bảng trùng \"Lưu Niên Văn Tinh\" trong sách; tên Lưu Văn Xương là cách gọi ở đây.") },
  { star: "Văn Khúc", annual: true, layer: "annual", place: PLACE.luuVanKhuc,
    source: { status: "chua-co", note: "Bảng theo can năm xem, trùng Lưu Khúc trong thư viện iztro." } },
  // Hỷ Thần trong vòng Bác Sĩ khởi từ Lưu Lộc Tồn: can dương thuận, can âm nghịch.
  { star: "Hỷ Thần", annual: true, layer: "annual", source: { status: "chua-co", note: "Chiều vòng lấy theo can năm xem." },
    place: { from: { byStem: { Giáp: "Dậu", Ất: "Thân", Bính: "Tý", Đinh: "Hợi", Mậu: "Tý", Kỷ: "Hợi", Canh: "Mão", Tân: "Dần", Nhâm: "Ngọ", Quý: "Tỵ" } } } },
  { star: "Lộc Tồn", annual: true, layer: "annual", place: PLACE.locTon, source: ANNUAL },
  { star: "Kình Dương", annual: true, layer: "annual", place: PLACE.kinhDuong, source: ANNUAL },
  { star: "Đà La", annual: true, layer: "annual", place: PLACE.daLa, source: ANNUAL },
  // Thái Tuế, Tang Môn, Long Đức, Bạch Hổ, Phúc Đức.
  { ring: "Thái Tuế", names: TAI_TUE_CYCLE, only: [0, 2, 7, 8, 9], annual: true, layer: "annual", place: PLACE.thaiTue, step: 1, source: ANNUAL },
  { star: "Thiên Mã", annual: true, layer: "annual", place: PLACE.thienMa, source: ANNUAL },
  { star: "Đào Hoa", annual: true, layer: "annual", place: PLACE.daoHoa, source: ANNUAL },
  { star: "Kiếp Sát", annual: true, layer: "annual", place: PLACE.kiepSat, source: ANNUAL },
  { star: "Hồng Loan", annual: true, layer: "annual", place: PLACE.hongLoan, source: ANNUAL },
  { star: "Thiên Hỷ", annual: true, layer: "annual", place: PLACE.thienHy, source: ANNUAL },
  { star: "Thiên Khốc", annual: true, layer: "annual", place: PLACE.thienKhoc, source: ANNUAL },
  { star: "Thiên Hư", annual: true, layer: "annual", place: PLACE.thienHu, source: ANNUAL },
  { star: "Thiên Đức", annual: true, layer: "annual", place: PLACE.thienDuc, source: ANNUAL },
  { star: "Nguyệt Đức", annual: true, layer: "annual", place: PLACE.nguyetDuc, source: ANNUAL },
];
