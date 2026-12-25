import type { ChartData } from "@/types/chart";
import { ANNUAL_AXIS_DOMAINS, type AnnualAxisDomain } from "../../../contracts/annual-axes";
import type { ZiweiSchool } from "../../../facts";
import {
  POLICY_V15,
  REFERENCE_V15,
  V15_ENGINE_VERSION,
  type V15Layer,
} from "../../../knowledge/annual-axes/v0.15";
import { resolveAnnualPalace, resolveSmallLimitPalace } from "../nam-phai-v08/resolve-annual-palace";
import { readElements, type ElementReading } from "./element-relations";
import { readPalace, type PalaceReading } from "./read-palace";
import { readStarMeaning, type StarMeaning } from "./star-meanings";
import { transformationsFor } from "./transformations";

export const DOMAIN_PALACES: Record<AnnualAxisDomain, string> = {
  health: "Tật Ách",
  family: "Điền Trạch",
  wealth: "Tài Bạch",
  career: "Quan Lộc",
  social: "Nô Bộc",
  romance: "Phu Thê",
};
const LAYERS: readonly V15Layer[] = ["natal", "decade", "year"];

export interface LayerPart {
  source: "domain-palace" | "decade-palace" | "small-limit" | "moving-decade" | "annual-palace";
  share: number;
  reading: PalaceReading;
  /** Chỉ có ở cung nhập hạn của Nam Phái. */
  elements?: ElementReading;
  /** Chỉ có ở Trung Châu: chính tinh hợp với lĩnh vực hay không. */
  meaning?: StarMeaning;
}
interface LayerRaw {
  value: number;
  parts: LayerPart[];
}
interface LayerResult extends LayerRaw {
  /** −1 rất xấu … +1 rất tốt, so với mức thường gặp. */
  signal: number;
}
interface AnnualAxisV15 {
  score: number | null;
  band: string | null;
  layers: Record<V15Layer, LayerResult> | null;
  reasonCodes: string[];
}
interface AnnualAxesV15Result {
  engineVersion: typeof V15_ENGINE_VERSION;
  school: ZiweiSchool;
  axes: Record<AnnualAxisDomain, AnnualAxisV15>;
}

/** Ba lớp trong [−1, 1] thành điểm 0–100. Giữ đúng tám dòng của bảng cát hung. */
export function combineLayers(signals: Record<V15Layer, number>): number {
  const net = LAYERS.reduce((sum, layer) => sum + POLICY_V15.layerWeights[layer] * signals[layer], 0);
  return Math.round((50 + 50 * net) * 10) / 10;
}

export function bandOf(score: number): string {
  return POLICY_V15.bands.find(({ min }) => score >= min)?.id ?? "difficult";
}

function layerOf(parts: LayerPart[]): LayerRaw {
  const total = parts.reduce((sum, { share }) => sum + share, 0);
  const shared = parts.map((part) => ({ ...part, share: part.share / total }));
  const value = shared.reduce(
    (sum, { share, reading, elements, meaning }) =>
      sum + share * (reading.value + (elements?.points ?? 0) + (meaning?.points ?? 0)),
    0,
  );
  return { value, parts: shared };
}

/** Ba lớp chưa so với mức thường gặp; `reason` khi lá số thiếu dữ kiện. */
export function readLayers(
  chart: ChartData,
  school: ZiweiSchool,
  domain: AnnualAxisDomain,
): { ok: true; layers: Record<V15Layer, LayerRaw> } | { ok: false; reason: string } {
  const name = DOMAIN_PALACES[domain];
  const natal = chart.palaces.find((palace) => palace.name === name);
  if (!natal) return { ok: false, reason: `missing-natal-palace:${name}` };
  if (!chart.majorFortunePalace) return { ok: false, reason: "missing-major-fortune" };
  const annual = resolveAnnualPalace(chart, name);
  if (!annual.ok) return { ok: false, reason: annual.reason };

  const decadeIndex = chart.majorFortunePalace.index;
  const flowStrength = POLICY_V15.flowStarStrength[school];

  if (school === "trung-chau") {
    // Cung của lĩnh vực tính từ Mệnh Đại Vận.
    const index = decadeIndex + natal.index - chart.menhIndex;
    const single = (source: LayerPart["source"], layer: V15Layer, palaceIndex: number, flow = 0): LayerRaw =>
      layerOf([{
        source,
        share: 1,
        reading: readPalace(chart, palaceIndex, {
          flowStrength: flow,
          transformations: transformationsFor(chart, layer),
          unwelcome: domain === "romance" ? POLICY_V15.trungChauUnwelcomeStars.romance : [],
        }),
        meaning: readStarMeaning(chart, palaceIndex, domain),
      }]);
    return {
      ok: true,
      layers: {
        natal: single("domain-palace", "natal", natal.index),
        decade: single("decade-palace", "decade", index),
        year: single("annual-palace", "year", annual.palace.palaceIndex, flowStrength),
      },
    };
  }

  const smallLimit = resolveSmallLimitPalace(chart);
  if (!smallLimit.ok) return { ok: false, reason: smallLimit.reason };
  const movingDecade = chart.annualHeadPalace;
  if (!movingDecade) return { ok: false, reason: "missing-moving-decade" };
  const shares = POLICY_V15.namPhaiYearShares;
  /** Cung nhập hạn: đọc sao rồi xét ngũ hành với Mệnh. */
  const entered = (source: LayerPart["source"], share: number, index: number, flow = flowStrength): LayerPart => ({
    source,
    share,
    reading: readPalace(chart, index, { flowStrength: flow }),
    elements: readElements(chart, index),
  });
  return {
    ok: true,
    layers: {
      natal: layerOf([{ source: "domain-palace", share: 1, reading: readPalace(chart, natal.index) }]),
      // Cung Đại Vận là nền chung của cả sáu lĩnh vực; Tiểu Hạn tác động lên nền đó.
      decade: layerOf([entered("decade-palace", 1, decadeIndex, 0)]),
      year: layerOf([
        entered("small-limit", shares.smallLimit, smallLimit.palace.palaceIndex),
        entered("moving-decade", shares.movingDecade, movingDecade.index),
        {
          source: "annual-palace",
          share: shares.annualPalace,
          reading: readPalace(chart, annual.palace.palaceIndex, { flowStrength }),
        },
      ]),
    },
  };
}

/**
 * Nghiên cứu, CHƯA phát hành: một cách đọc cung dùng chung cho hai trường phái,
 * đọc ba lần (lá số gốc, Đại Vận, năm) rồi cộng theo tỷ lệ 2 : 3 : 5.
 */
export function analyzeAnnualAxesV15(chart: ChartData, school: ZiweiSchool): AnnualAxesV15Result {
  const axes = {} as Record<AnnualAxisDomain, AnnualAxisV15>;
  for (const domain of ANNUAL_AXIS_DOMAINS) {
    const read = readLayers(chart, school, domain);
    if (!read.ok) {
      axes[domain] = { score: null, band: null, layers: null, reasonCodes: [read.reason] };
      continue;
    }
    const layers = {} as Record<V15Layer, LayerResult>;
    for (const layer of LAYERS) {
      const { mean, sd } = REFERENCE_V15[school][domain][layer];
      const raw = read.layers[layer];
      layers[layer] = { ...raw, signal: Math.tanh((raw.value - mean) / sd / POLICY_V15.layerSpread) };
    }
    const score = combineLayers({
      natal: layers.natal.signal,
      decade: layers.decade.signal,
      year: layers.year.signal,
    });
    axes[domain] = { score, band: bandOf(score), layers, reasonCodes: [] };
  }
  return { engineVersion: V15_ENGINE_VERSION, school, axes };
}
