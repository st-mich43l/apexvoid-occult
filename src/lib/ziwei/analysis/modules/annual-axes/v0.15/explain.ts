import type { ChartData } from "@/types/chart";
import type { AnnualAxisDomain } from "../../../contracts/annual-axes";
import type { ZiweiSchool } from "../../../facts";
import { POLICY_V15, type V15Layer } from "../../../knowledge/annual-axes/v0.15";
import { analyzeAnnualAxesV15, DOMAIN_PALACES, type LayerPart } from "./analyze";

interface LayerReason {
  layer: V15Layer;
  /** Điểm lớp này cộng hoặc trừ so với mốc 50; ba lớp cộng lại đúng bằng phần lệch. */
  points: number;
  /** Cung được đọc và chính tinh tại đó, vd. "Tiểu Hạn tại Dần: Tử Vi, Thiên Phủ". */
  places: string[];
  support: string[];
  pressure: string[];
}

export interface LayeredExplanation {
  score: number;
  layers: LayerReason[];
}

const LAYERS: readonly V15Layer[] = ["natal", "decade", "year"];
const TOP = 3;

function placeOf(chart: ChartData, school: ZiweiSchool, domain: AnnualAxisDomain, part: LayerPart): string {
  const { palaceIndex, facts } = part.reading;
  const { branch } = chart.palaces.find(({ index }) => index === palaceIndex)!;
  const palace = DOMAIN_PALACES[domain];
  const name = {
    "domain-palace": `Cung ${palace}`,
    "decade-palace": school === "nam-phai" ? "Đại Vận" : `${palace} Đại Vận`,
    "small-limit": "Tiểu Hạn",
    "moving-decade": "Lưu đại hạn",
    "annual-palace": `Lưu ${palace}`,
  }[part.source];
  const seated = facts.filter(({ main, role }) => main && role === "self");
  const stars = seated.map(({ star }) => star).join(", ");
  return `${name} tại ${branch}: ${stars}${seated.some(({ borrowed }) => borrowed) ? " (mượn cung đối)" : ""}`;
}

/** Yếu tố mạnh nhất mỗi chiều; cùng một yếu tố ở nhiều cung thì gộp lại. */
function strongest(parts: readonly LayerPart[]): Pick<LayerReason, "support" | "pressure"> {
  const totals = new Map<string, number>();
  const add = (label: string, points: number) => totals.set(label, (totals.get(label) ?? 0) + points);
  for (const { share, reading, elements, meaning } of parts) {
    for (const { star, main, points } of reading.facts) {
      add(main ? `${star} ${points < 0 ? "hãm" : "sáng"}` : star, share * points);
    }
    if (elements) add(elements.points < 0 ? "Ngũ hành nghịch với Mệnh" : "Ngũ hành thuận với Mệnh", share * elements.points);
    if (meaning) add(`${meaning.stars.join(", ")} ${meaning.points < 0 ? "không hợp" : "hợp"} lĩnh vực này`, share * meaning.points);
  }
  const pick = (sign: 1 | -1) => [...totals]
    .filter(([, points]) => sign * points > 1e-9)
    .sort(([, a], [, b]) => sign * (b - a))
    .slice(0, TOP)
    .map(([label]) => label);
  return { support: pick(1), pressure: pick(-1) };
}

/** Diễn giải điểm V0.15 theo ba lớp. Không chấm lại điểm. */
export function explainAnnualAxisV15(
  chart: ChartData,
  school: ZiweiSchool,
  domain: AnnualAxisDomain,
): LayeredExplanation | null {
  const { score, layers } = analyzeAnnualAxesV15(chart, school).axes[domain];
  if (score === null || layers === null) return null;
  const tenths = LAYERS.map((layer) => Math.round(500 * POLICY_V15.layerWeights[layer] * layers[layer].signal));
  // Dồn sai số làm tròn vào lớp năm, lớp nặng nhất.
  tenths[2]! += Math.round((score - 50) * 10) - tenths.reduce((a, b) => a + b, 0);
  return {
    score,
    layers: LAYERS.map((layer, i) => ({
      layer,
      points: tenths[i]! / 10,
      places: layers[layer].parts.map((part) => placeOf(chart, school, domain, part)),
      ...strongest(layers[layer].parts),
    })),
  };
}
