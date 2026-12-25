import policyJson from "./policy.v0.15.json";
import referenceJson from "./reference.v0.15.json";
import starMeaningsJson from "./star-meanings.trung-chau.v0.15.json";
import type { AnnualAxisDomain } from "../../../contracts/annual-axes";
import type { ZiweiSchool } from "../../../facts";

export const V15_ENGINE_VERSION = "0.15.0" as const;
export { policyJson as POLICY_V15 };

interface StarMeaningTable {
  stars: Record<string, { base: number | null; bright: number | null; fallen: number | null }>;
  pairs: Record<string, number>;
  pairsByBranch: Record<string, Record<string, number>>;
}
interface StarMeaningOverride {
  stars: Record<string, number>;
  pairs: Record<string, number>;
  pairsByBranch: Record<string, Record<string, number>>;
}

/** Chính tinh và cặp chính tinh tốt hay xấu cho từng lĩnh vực (Trung Châu). */
export const STAR_MEANINGS_V15 = starMeaningsJson as unknown as {
  domains: Record<AnnualAxisDomain, StarMeaningTable>;
  overrides: Partial<Record<AnnualAxisDomain, StarMeaningOverride>>;
};

export type V15Layer = "natal" | "decade" | "year";
interface LayerReference {
  mean: number;
  sd: number;
}

/**
 * Mức thường gặp của từng lớp, đo trên lá số ngẫu nhiên có hạt giống cố định
 * (`npm run research:annual-axes-v015 -- reference`). Nhờ đó 50 là một năm bình thường.
 */
export const REFERENCE_V15 = referenceJson as unknown as Record<
  ZiweiSchool,
  Record<AnnualAxisDomain, Record<V15Layer, LayerReference>>
>;
