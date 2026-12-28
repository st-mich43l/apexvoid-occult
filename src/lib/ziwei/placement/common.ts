/** Cách an chung cho cả hai phái. Nguồn ghi riêng theo phái ở nam-phai.ts và trung-chau.ts. */
import {
  LUU_HA_BY_STEM,
  LUU_VAN_KHUC,
  LUU_VAN_XUONG,
  LOC_TON_BY_STEM,
  STEM_SUPPORT,
  STEM_THIEN_TRU,
} from "../calculation/shared-primitives";
import type { KhoiVietTable } from "../schools/policy-types";
import type { Place } from "./types";

type Table = Record<string, string>;

/** "Dần Ngọ Tuất" → "Sửu", … thành bảng tra theo từng chi năm. */
function groups(rows: Record<string, string>): { byYearBranch: Table } {
  const table: Table = {};
  for (const [years, branch] of Object.entries(rows)) {
    for (const year of years.split(" ")) table[year] = branch;
  }
  return { byYearBranch: table };
}

const pick = (key: "ThiênQuan" | "ThiênPhúc") => ({
  byStem: Object.fromEntries(Object.entries(STEM_SUPPORT).map(([stem, row]) => [stem, row[key]])),
});

/** Khôi (0) hoặc Việt (1) từ bảng của từng phái. */
export const khoiViet = (table: KhoiVietTable, which: 0 | 1): Place => ({
  from: { byStem: Object.fromEntries(Object.entries(table).map(([stem, pair]) => [stem, pair[which]])) },
});

const LOC_TON = { byStem: LOC_TON_BY_STEM } as const;

export const HOA_START = groups({
  "Dần Ngọ Tuất": "Sửu", "Thân Tý Thìn": "Dần", "Tỵ Dậu Sửu": "Mão", "Hợi Mão Mùi": "Dậu",
});
export const LINH_START = groups({
  "Dần Ngọ Tuất": "Mão", "Thân Tý Thìn": "Tuất", "Tỵ Dậu Sửu": "Tuất", "Hợi Mão Mùi": "Tuất",
});

export const PLACE = {
  taPhu: { from: "Thìn", count: { month: 1 } },
  huuBat: { from: "Tuất", count: { month: -1 } },
  vanXuong: { from: "Tuất", count: { hour: -1 } },
  vanKhuc: { from: "Thìn", count: { hour: 1 } },
  locTon: { from: LOC_TON },
  kinhDuong: { from: LOC_TON, shift: 1 },
  daLa: { from: LOC_TON, shift: -1 },
  diaKhong: { from: "Hợi", count: { hour: -1 } },
  diaKiep: { from: "Hợi", count: { hour: 1 } },
  thaiPhu: { from: "Ngọ", count: { hour: 1 } },
  phongCao: { from: "Dần", count: { hour: 1 } },
  tamThai: { from: "Thìn", count: { month: 1, day: 1 } },
  batToa: { from: "Tuất", count: { month: -1, day: -1 } },
  anQuang: { from: "Tuất", count: { hour: -1, day: 1 }, shift: -1 },
  thienQuan: { from: pick("ThiênQuan") },
  thienPhuc: { from: pick("ThiênPhúc") },
  thienTru: { from: { byStem: STEM_THIEN_TRU } },
  luuHa: { from: { byStem: LUU_HA_BY_STEM } },
  hongLoan: { from: "Mão", count: { yearBranch: -1 } },
  thienHy: { from: "Dậu", count: { yearBranch: -1 } },
  thienKhoc: { from: "Ngọ", count: { yearBranch: -1 } },
  thienHu: { from: "Ngọ", count: { yearBranch: 1 } },
  longTri: { from: "Thìn", count: { yearBranch: 1 } },
  phuongCac: { from: "Tuất", count: { yearBranch: -1 } },
  thienDuc: { from: "Dậu", count: { yearBranch: 1 } },
  nguyetDuc: { from: "Tỵ", count: { yearBranch: 1 } },
  thienKhong: { from: "Sửu", count: { yearBranch: 1 } },
  thaiTue: { from: "Tý", count: { yearBranch: 1 } },
  thienHinh: { from: "Dậu", count: { month: 1 } },
  thienRieu: { from: "Sửu", count: { month: 1 } },
  thienTai: { from: { palace: "Mệnh" }, count: { yearBranch: 1 } },
  thienTho: { from: { palace: "Thân" }, count: { yearBranch: 1 } },
  dauQuan: { from: "Tý", count: { yearBranch: 1, month: -1, hour: 1 } },
  thienMa: { from: groups({ "Dần Ngọ Tuất": "Thân", "Thân Tý Thìn": "Dần", "Tỵ Dậu Sửu": "Hợi", "Hợi Mão Mùi": "Tỵ" }) },
  hoaCai: { from: groups({ "Dần Ngọ Tuất": "Tuất", "Thân Tý Thìn": "Thìn", "Tỵ Dậu Sửu": "Sửu", "Hợi Mão Mùi": "Mùi" }) },
  daoHoa: { from: groups({ "Dần Ngọ Tuất": "Mão", "Thân Tý Thìn": "Dậu", "Tỵ Dậu Sửu": "Ngọ", "Hợi Mão Mùi": "Tý" }) },
  kiepSat: { from: groups({ "Dần Ngọ Tuất": "Hợi", "Thân Tý Thìn": "Tỵ", "Tỵ Dậu Sửu": "Dần", "Hợi Mão Mùi": "Thân" }) },
  phaToai: { from: groups({ "Tý Ngọ Mão Dậu": "Tỵ", "Dần Thân Tỵ Hợi": "Dậu", "Thìn Tuất Sửu Mùi": "Sửu" }) },
  coThan: { from: groups({ "Hợi Tý Sửu": "Dần", "Dần Mão Thìn": "Tỵ", "Tỵ Ngọ Mùi": "Thân", "Thân Dậu Tuất": "Hợi" }) },
  quaTu: { from: groups({ "Hợi Tý Sửu": "Tuất", "Dần Mão Thìn": "Sửu", "Tỵ Ngọ Mùi": "Thìn", "Thân Dậu Tuất": "Mùi" }) },
  tuongTinh: { from: groups({ "Dần Ngọ Tuất": "Ngọ", "Thân Tý Thìn": "Tý", "Tỵ Dậu Sửu": "Dậu", "Hợi Mão Mùi": "Mão" }) },
  luuVanXuong: { from: { byStem: LUU_VAN_XUONG } },
  luuVanKhuc: { from: { byStem: LUU_VAN_KHUC } },
} as const satisfies Record<string, Place>;
