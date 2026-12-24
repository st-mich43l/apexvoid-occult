import type { ChartData } from "@/types/chart";
import { ANNUAL_AXIS_DOMAINS, type AnnualAxisDomain } from "../../../contracts/annual-axes";
import { loadAnnualAxesKnowledgeV08NamPhai } from "../../../knowledge/annual-axes/v0.8";
import { loadAnnualAxesKnowledgeV10 } from "../../../knowledge/annual-axes/v0.10";
import {
  CONTROL_LAYERED_BALANCED,
  getV12ProfileWeights,
  loadAnnualAxesKnowledgeV12,
} from "../../../knowledge/annual-axes/v0.12";
import { V14_CANDIDATE_ID, V14_ENGINE_VERSION, mainStarReadingPoints } from "../../../knowledge/annual-axes/v0.14";
import { composeLayerNets, compositeNetToRaw } from "../v0.10-layered/compose";
import { normalizeWithV08Mapping, resolveV08Band } from "../v0.10-layered/normalize";
import { computeResonance } from "../v0.10-layered/resonance";
import { adaptNatalFoundationV12 } from "../v0.12/adapt-natal";
import { analyzeAnnualAxesNamPhaiV12 } from "../v0.12/analyze";
import type { StaticPalaceV12Score } from "../v0.12/score-static-palace";
import { palaceSignedNet } from "../v0.12/static-signal";

interface AnnualAxisV14 {
  score: number | null;
  band: string | null;
  natalNet: number;
  /** Câu luận chính tinh của từng cung; `null` khi không có. */
  readings: Array<{ palace: string; points: number | null }>;
}

interface AnnualAxesV14Result {
  candidateId: typeof V14_CANDIDATE_ID;
  engineVersion: typeof V14_ENGINE_VERSION;
  axes: Record<AnnualAxisDomain, AnnualAxisV14>;
}

function palaceNet(chart: ChartData, context: StaticPalaceV12Score, epsilon: number, referenceMass: number) {
  const palace = chart.palaces.find(({ index }) => index === context.palaceIndex);
  const mainStars = (palace?.stars ?? []).filter(({ layer }) => layer === "major").map(({ name }) => name);
  const points = palace ? mainStarReadingPoints(palace.name, palace.branch, mainStars) : null;

  // V0.12 đã cộng điểm cho Vũ Khúc, Thái Âm ở trục tài lộc: bỏ ra để không tính hai lần.
  let positive = Math.max(0, points ?? 0);
  let negative = Math.max(0, -(points ?? 0));
  for (const fact of context.evidence) {
    if (fact.adjudication !== "admitted" || mainStars.includes(fact.starName)) continue;
    if (fact.polarity === "support") positive += fact.magnitudeOrdinal;
    else negative += fact.magnitudeOrdinal;
  }
  return { points, signedNet: palaceSignedNet({ positive, negative, epsilon, referenceMass }).signedNet };
}

/**
 * Nghiên cứu, CHƯA phát hành: V0.12 cộng thêm câu luận chính tinh của Tân Biên
 * vào lớp lá số gốc. Lớp Đại Vận, Lưu Niên, trọng số và thang điểm giữ như V0.12.
 */
export function analyzeAnnualAxesNamPhaiV14(chart: ChartData): AnnualAxesV14Result {
  const base = analyzeAnnualAxesNamPhaiV12(chart);
  const knowledge = loadAnnualAxesKnowledgeV10();
  const { epsilon, selectedReferenceMass } = loadAnnualAxesKnowledgeV12();
  const loaded = loadAnnualAxesKnowledgeV08NamPhai();
  const { byDomain } = adaptNatalFoundationV12({
    chart,
    knowledge,
    domains: ANNUAL_AXIS_DOMAINS,
    projectionVariant: "legacy",
  });

  const axes = {} as Record<AnnualAxisDomain, AnnualAxisV14>;
  for (const domain of ANNUAL_AXIS_DOMAINS) {
    const { decade, annual, finalScore } = base.axes[domain];
    const { signal, aggregate } = byDomain[domain];
    const palaces = (aggregate?.palaceContexts ?? []).map((context) => ({
      palace: context.palaceName,
      weight: context.roleWeight,
      ...palaceNet(chart, context, epsilon, selectedReferenceMass),
    }));
    const natal = { ...signal, signedNet: palaces.reduce((sum, p) => sum + p.weight * p.signedNet, 0) };
    const readings = palaces.map(({ palace, points }) => ({ palace, points }));
    if (finalScore == null || !loaded.ok) {
      axes[domain] = { score: null, band: null, natalNet: natal.signedNet, readings };
      continue;
    }
    const resonance = computeResonance({ domain, natal, decade, annual, config: knowledge.resonance });
    const { compositeNet } = composeLayerNets({
      natal, decade, annual, resonance, weights: getV12ProfileWeights(CONTROL_LAYERED_BALANCED),
    });
    const score = normalizeWithV08Mapping(compositeNetToRaw(compositeNet, loaded.knowledge), loaded.knowledge);
    axes[domain] = { score, band: resolveV08Band(score, loaded.knowledge), natalNet: natal.signedNet, readings };
  }
  return { candidateId: V14_CANDIDATE_ID, engineVersion: V14_ENGINE_VERSION, axes };
}
