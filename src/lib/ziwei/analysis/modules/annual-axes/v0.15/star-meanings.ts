import type { ChartData } from "@/types/chart";
import type { AnnualAxisDomain } from "../../../contracts/annual-axes";
import { POLICY_V15, STAR_MEANINGS_V15 } from "../../../knowledge/annual-axes/v0.15";

export interface StarMeaning {
  stars: string[];
  /** Cung các chính tinh thật sự đóng; khác cung đang đọc khi mượn sao. */
  seatedBranch: string;
  points: number;
  source: "classic" | "vuong-dinh-chi" | "none";
}

const BRIGHT = new Set(["Miếu", "Vượng"]);

/**
 * Chính tinh của cung hợp hay không hợp với lĩnh vực đang xét. Theo Tử Vi Đẩu Số
 * Toàn Thư; chỗ Vương Đình Chi nói khác thì theo ông.
 */
export function readStarMeaning(chart: ChartData, palaceIndex: number, domain: AnnualAxisDomain): StarMeaning {
  const seatOf = (index: number) => {
    const palace = chart.palaces.find((p) => p.index === ((index % 12) + 12) % 12)!;
    return { branch: palace.branch, stars: (palace.stars ?? []).filter(({ layer }) => layer === "major") };
  };
  const own = seatOf(palaceIndex);
  const seat = own.stars.length > 0 ? own : seatOf(palaceIndex + 6);
  const names = seat.stars.map(({ name }) => name).sort((a, b) => (a < b ? -1 : 1));
  const key = names.join("+");
  const table = STAR_MEANINGS_V15.domains[domain];
  const override = STAR_MEANINGS_V15.overrides[domain];

  const result = (value: number | null | undefined, source: StarMeaning["source"]): StarMeaning => ({
    stars: names,
    seatedBranch: seat.branch,
    points: (value ?? 0) * POLICY_V15.starMeaningStrength.value,
    source: value == null ? "none" : source,
  });

  const special = override?.pairsByBranch[key]?.[seat.branch] ?? override?.pairs[key] ?? override?.stars[key];
  if (special != null) return result(special, "vuong-dinh-chi");
  const pair = table.pairsByBranch[key]?.[seat.branch] ?? table.pairs[key];
  if (pair != null) return result(pair, "classic");

  // Sao đơn, hoặc cặp sách không luận riêng: lấy trung bình lời luận của từng sao.
  const singles = seat.stars.flatMap(({ name, brightness }) => {
    const entry = table.stars[name]!;
    const byBrightness = BRIGHT.has(brightness ?? "")
      ? entry.bright
      : brightness === "Hãm" ? entry.fallen : null;
    const value = byBrightness ?? entry.base;
    return value === null ? [] : [value];
  });
  return result(singles.length ? singles.reduce((a, b) => a + b, 0) / singles.length : null, "classic");
}
