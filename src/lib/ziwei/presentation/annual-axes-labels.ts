import type { AnnualAxisEvidence } from "@/lib/ziwei/analysis/modules/annual-axes/types";
import type { AnnualAxisDomain } from "@/lib/ziwei/analysis";
import type {
  AnnualAxisBand,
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
