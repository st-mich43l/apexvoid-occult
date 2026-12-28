import type { AnnualAxisEvidence } from "@/lib/ziwei/analysis/modules/annual-axes/types";
import type { AnnualAxisDomain } from "@/lib/ziwei/analysis";
import type {
  AnnualAxisBand,
  AnnualAxisResult,
} from "@/lib/ziwei/analysis/modules/annual-axes";

/** Domain order that the radar/cards use — matches the contract order.
 * Tests import this constant so it must be a stable, exported value. */
export const ANNUAL_AXIS_DOMAIN_ORDER: readonly AnnualAxisDomain[] = [
  "health",
  "family",
  "wealth",
  "career",
  "social",
  "romance",
] as const;

/** Vietnamese labels for the six annual axes — mirrors
 * `annual-axis-definitions.v0.json#domains[].labelVi` but is used by the
 * UI at render time so the labels stay stable if the JSON is ever
 * reshuffled. */
export const ANNUAL_AXIS_LABEL_VI: Record<AnnualAxisDomain, string> = {
  health: "Sức khỏe",
  family: "Gia đạo",
  wealth: "Tài lộc",
  career: "Công việc",
  social: "Giao hữu",
  romance: "Tình duyên",
};

export const ANNUAL_AXIS_BAND_LABEL_VI: Record<AnnualAxisBand, string> = {
  guarded: "Cẩn trọng",
  balanced: "Cân bằng",
  supportive: "Thuận lợi",
  strong: "Mạnh",
};

/**
 * Điều người xem cần biết khi điểm chưa đủ ba tầng; null khi không thiếu gì.
 *
 * V0.12 đặt `partial-data` cho 72% điểm Nam Phái, gần như luôn vì Đại Vận không có yếu tố nào
 * tính cho mặt đó, hoặc vì trục sức khỏe có cung Tiểu Hạn chỉ đọc được ở tầng năm.
 * Cả hai đều không phải thiếu dữ liệu.
 * @public Giao diện SvelteKit dùng hàm này.
 */
export function annualAxisGapVi(axis: AnnualAxisResult): string | null {
  if (axis.status !== "partial-data") return null;
  if (axis.engine !== "v0.12") return "thiếu một số dữ liệu";
  const { decade, annual } = axis.v10Trace;
  if (decade.availability === "unavailable") return "chưa vào Đại Vận";
  const decadeScored = decade.supportMass + decade.pressureMass > 0;
  const decadePartial = decade.availability === "partial" && decadeScored && decade.coverage >= 0.999;
  return annual.availability === "partial" || decadePartial ? "thiếu một số dữ liệu" : null;
}

export const ANNUAL_EVIDENCE_CATEGORY_VI: Record<AnnualAxisEvidence["category"], string> = {
  star: "Sao",
  mutagen: "Tứ Hóa",
  "focal-marker": "Điểm chú",
  "annual-focus": "Trọng tâm năm",
  interaction: "Tương tác",
};

export const ANNUAL_EVIDENCE_ROLE_VI: Record<AnnualAxisEvidence["frameRole"], string> = {
  focus: "Bản cung",
  opposite: "Đối cung",
  trine: "Tam hợp",
};

export const ANNUAL_EVIDENCE_LAYER_VI: Record<AnnualAxisEvidence["layer"], string> = {
  annual: "Lưu niên",
  "major-fortune": "Đại vận",
  "natal-activated": "Bản mệnh",
};
