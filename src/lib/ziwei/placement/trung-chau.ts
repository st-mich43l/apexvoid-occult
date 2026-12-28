/**
 * Luật an sao Trung Châu, đối chiếu Vương Đình Chi, Trung Châu phái Tử Vi Đẩu Số sơ cấp giảng
 * nghĩa, An tinh khẩu quyết (bản chép trên pixnet; nhiều bảng là ảnh, không đọc được bằng chữ).
 */
import { DOCTOR_CYCLE, MAIN_OFFSETS, TAI_TUE_CYCLE, TIANFU_OFFSETS } from "../calculation/shared-primitives";
import { TRUNG_CHAU_KHOI_VIET } from "../schools/trung-chau-policy";
import { HOA_START, khoiViet, LINH_START, PLACE } from "./common";
import type { PlacementRule, RuleSource } from "./types";

const TUONG_TINH_CYCLE = ["Tướng Tinh", "Phàn An", "Tuế Dịch", "Tức Thần", "Hoa Cái", "Kiếp Sát", "Tai Sát", "Thiên Sát", "Chỉ Bối", "Hàm Trì", "Nguyệt Sát", "Vong Thần"];
const text = (item: string): RuleSource => ({ ref: "vuong-dinh-chi", section: item, status: "khop" });
const partly = (item: string, note: string): RuleSource => ({ ref: "vuong-dinh-chi", section: item, status: "mot-phan", note });
const TABLE_IS_IMAGE = "Bảng đầy đủ là ảnh, không đọc được bằng chữ; đã đối chiếu với thư viện iztro.";
const FLOWING = partly("43", "Mục 43 liệt kê các sao lưu; chưa đọc được từng tên.");
const none = (note: string): RuleSource => ({ status: "chua-co", note });

/** Chính tinh an trước, vì thứ tự sao trong cung là một phần của dữ liệu lá số. */
export const TRUNG_CHAU_MAIN_STARS: readonly PlacementRule[] = [
  ...MAIN_OFFSETS.map(([star, shift]) => ({
    star, layer: "major", place: { from: { anchor: "Tử Vi" }, shift }, source: text("6, 8") }) as const),
  ...TIANFU_OFFSETS.map(([star, shift]) => ({
    star, layer: "major", place: { from: { anchor: "Thiên Phủ" }, shift }, source: text("7, 8") }) as const),
];

export const TRUNG_CHAU_RULES: readonly PlacementRule[] = [
  // Lục cát, lục sát, Lộc Mã, vòng Bác Sĩ
  { star: "Tả Phụ", layer: "helper", place: PLACE.taPhu, source: text("9") },
  { star: "Hữu Bật", layer: "helper", place: PLACE.huuBat, source: text("9") },
  { star: "Văn Xương", layer: "helper", place: PLACE.vanXuong, source: text("9") },
  { star: "Văn Khúc", layer: "helper", place: PLACE.vanKhuc, source: text("9") },
  { star: "Thiên Khôi", layer: "helper", place: khoiViet(TRUNG_CHAU_KHOI_VIET, 0), source: partly("11", TABLE_IS_IMAGE) },
  { star: "Thiên Việt", layer: "helper", place: khoiViet(TRUNG_CHAU_KHOI_VIET, 1), source: partly("11", TABLE_IS_IMAGE) },
  { star: "Lộc Tồn", layer: "wealth", place: PLACE.locTon, source: text("12") },
  { star: "Kình Dương", layer: "tough", place: PLACE.kinhDuong, source: text("12") },
  { star: "Đà La", layer: "tough", place: PLACE.daLa, source: text("12") },
  { ring: "Bác Sĩ", names: DOCTOR_CYCLE, layer: "cycle", place: PLACE.locTon, step: "theo", source: text("41") },
  { star: "Hỏa Tinh", layer: "harm", place: { from: HOA_START, count: { hour: 1 } }, source: text("13") },
  { star: "Linh Tinh", layer: "harm", place: { from: LINH_START, count: { hour: 1 } }, source: text("13") },
  { star: "Địa Không", layer: "harm", place: PLACE.diaKhong, source: text("9") },
  { star: "Địa Kiếp", layer: "harm", place: PLACE.diaKiep, source: text("9") },
  { star: "Thiên Mã", layer: "move", place: PLACE.thienMa, source: text("18") },

  // Khoa danh chư diệu
  { star: "Tam Thai", layer: "helper", place: PLACE.tamThai, source: text("34") },
  { star: "Bát Tọa", layer: "helper", place: PLACE.batToa, source: text("34") },
  { star: "Ân Quang", layer: "helper", place: PLACE.anQuang, source: text("35") },
  { star: "Thiên Quý", layer: "helper", place: { from: "Thìn", count: { hour: 1, day: 1 }, shift: -1 }, source: text("35") },
  { star: "Thai Phụ", layer: "helper", place: PLACE.thaiPhu, source: text("28") },
  { star: "Phong Cáo", layer: "helper", place: PLACE.phongCao, source: text("28") },
  { star: "Thiên Quan", layer: "helper", place: PLACE.thienQuan, source: partly("14", TABLE_IS_IMAGE) },
  { star: "Thiên Phúc", layer: "helper", place: PLACE.thienPhuc, source: partly("14", TABLE_IS_IMAGE) },
  { star: "Thiên Trù", layer: "helper", place: PLACE.thienTru, source: partly("15", TABLE_IS_IMAGE) },

  // Tạp diệu
  { star: "Hồng Loan", layer: "romance", place: PLACE.hongLoan, source: text("20") },
  { star: "Thiên Hỷ", layer: "romance", place: PLACE.thienHy, source: text("20") },
  { star: "Thiên Khốc", layer: "harm", place: PLACE.thienKhoc, source: text("19") },
  { star: "Thiên Hư", layer: "harm", place: PLACE.thienHu, source: text("19") },
  { star: "Đào Hoa", layer: "romance", place: PLACE.daoHoa, source: partly("24", "Trong bài gọi là Hàm Trì, một trong sáu sao của mục 24.") },
  { star: "Hoa Cái", layer: "cycle", place: PLACE.hoaCai, source: partly("24", TABLE_IS_IMAGE) },
  { star: "Long Trì", layer: "helper", place: PLACE.longTri, source: text("27") },
  { star: "Phượng Các", layer: "helper", place: PLACE.phuongCac, source: text("27") },
  { star: "Phá Toái", layer: "harm", place: PLACE.phaToai, source: partly("24", TABLE_IS_IMAGE) },
  { star: "Cô Thần", layer: "harm", place: PLACE.coThan, source: partly("21", TABLE_IS_IMAGE) },
  { star: "Quả Tú", layer: "harm", place: PLACE.quaTu, source: partly("21", TABLE_IS_IMAGE) },
  { star: "Thiên Đức", layer: "helper", place: PLACE.thienDuc, source: text("25") },
  { star: "Nguyệt Đức", layer: "helper", place: PLACE.nguyetDuc, source: partly("24", TABLE_IS_IMAGE) },
  { star: "Thiên Hình", layer: "harm", place: PLACE.thienHinh, source: text("29") },
  { star: "Thiên Riêu", layer: "romance", place: PLACE.thienRieu, source: text("29") },
  { star: "Thiên Vu", layer: "helper", place: { from: { byMonth: ["Tỵ", "Thân", "Dần", "Hợi", "Tỵ", "Thân", "Dần", "Hợi", "Tỵ", "Thân", "Dần", "Hợi"] } }, source: text("30") },
  { star: "Thiên Nguyệt", layer: "harm", place: { from: { byMonth: ["Tuất", "Tỵ", "Thìn", "Dần", "Mùi", "Mão", "Hợi", "Mùi", "Dần", "Ngọ", "Tuất", "Dần"] } }, source: partly("31", TABLE_IS_IMAGE) },
  { star: "Âm Sát", layer: "harm", place: { from: { byMonth: ["Dần", "Tý", "Tuất", "Thân", "Ngọ", "Thìn", "Dần", "Tý", "Tuất", "Thân", "Ngọ", "Thìn"] } }, source: text("32") },
  { star: "Nguyệt Giải", layer: "helper", place: { from: { byMonth: ["Thân", "Thân", "Tuất", "Tuất", "Tý", "Tý", "Dần", "Dần", "Thìn", "Thìn", "Ngọ", "Ngọ"] } }, source: partly("30", "Bài gọi là Giải Thần, hai tháng một cung; bảng đầy đủ là ảnh.") },
  { star: "Thiên Tài", layer: "cycle", place: PLACE.thienTai, source: text("26") },
  { star: "Thiên Thọ", layer: "cycle", place: PLACE.thienTho, source: text("26") },

  // Sao lưu niên
  { star: "Thiên Khôi", annual: true, layer: "annual", place: khoiViet(TRUNG_CHAU_KHOI_VIET, 0), source: FLOWING },
  { star: "Thiên Việt", annual: true, layer: "annual", place: khoiViet(TRUNG_CHAU_KHOI_VIET, 1), source: FLOWING },
  { star: "Văn Xương", annual: true, layer: "annual", place: PLACE.luuVanXuong, source: partly("42", TABLE_IS_IMAGE) },
  { star: "Văn Khúc", annual: true, layer: "annual", place: PLACE.luuVanKhuc, source: partly("42", TABLE_IS_IMAGE) },
  { star: "Lộc Tồn", annual: true, layer: "annual", place: PLACE.locTon, source: FLOWING },
  { star: "Kình Dương", annual: true, layer: "annual", place: PLACE.kinhDuong, source: FLOWING },
  { star: "Đà La", annual: true, layer: "annual", place: PLACE.daLa, source: FLOWING },
  { star: "Thiên Mã", annual: true, layer: "annual", place: PLACE.thienMa, source: FLOWING },

  // Các vòng và sao còn lại. Hoa Cái, Kiếp Sát của vòng Tướng Tinh trùng sao đã an thì không lặp.
  { ring: "Thái Tuế", names: TAI_TUE_CYCLE, layer: "cycle", place: PLACE.thaiTue, step: 1, source: text("39") },
  { ring: "Tướng Tinh", names: TUONG_TINH_CYCLE, layer: "cycle", place: PLACE.tuongTinh, step: 1, source: text("40") },
  { void: "Tuần", layer: "void", source: text("17") },
  { void: "Triệt", layer: "void",
    source: partly("16", "Bài phân một cung chính, một cung phụ theo âm dương của can năm; ở đây an cả hai như nhau.") },
  { star: "Thiên La", layer: "void", place: { from: "Thìn" }, source: none("Không thấy trong 47 mục an sao.") },
  { star: "Địa Võng", layer: "void", place: { from: "Tuất" }, source: none("Không thấy trong 47 mục an sao.") },
  { star: "Thiên Sứ", layer: "harm", place: { from: { palace: "Tật Ách", reversed: "Nô Bộc" } }, source: text("33") },
  { star: "Thiên Thương", layer: "harm", place: { from: { palace: "Nô Bộc", reversed: "Tật Ách" } }, source: text("33") },
  { star: "Đẩu Quân", layer: "harm", place: PLACE.dauQuan,
    source: partly("46", "Trong bài, Đẩu Quân là cung khởi tháng Giêng của năm xem, tính từ Thái Tuế năm xem; ở đây an theo chi năm sinh.") },
  { star: "Lưu Hà", layer: "harm", place: PLACE.luuHa, source: none("Không thấy trong 47 mục an sao; đang dùng chung bảng với Nam Phái.") },
  { star: "Thiên Không", layer: "void", place: PLACE.thienKhong, source: text("18") },
  { star: "Kiếp Sát", layer: "harm", place: PLACE.kiepSat, source: text("22") },
];
