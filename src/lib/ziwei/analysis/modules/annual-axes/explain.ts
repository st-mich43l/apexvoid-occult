/**
 * Diễn giải điểm khí vận năm: yếu tố nào kéo điểm lên, yếu tố nào kéo xuống.
 * Chỉ đọc lại kết quả của engine đã phát hành, không chấm điểm và không đổi điểm.
 *
 * Nam Phái V0.12: compositeNet là tổng có trọng số của các lớp, mỗi lớp là tổng đóng góp của từng sao,
 * nên phần lệch khỏi 50 chia được chính xác theo tỷ lệ đóng góp.
 * Trung Châu V0.2: công thức phi tuyến theo từng nhóm, không quy ra điểm được; chỉ xếp hạng.
 */
import type { ChartData, School } from "@/types/chart";
import type { AnnualAxisDomain } from "../../contracts/annual-axes";
import { loadAnnualAxesKnowledgeV08NamPhai } from "../../knowledge/annual-axes/v0.8";
import { loadAnnualAxesKnowledgeV10 } from "../../knowledge/annual-axes/v0.10";
import { analyzeAnnualAxes as analyzeTrungChau } from "./analyze";
import type { AnnualLayerSignal } from "./v0.10-layered/types";
import { adaptNatalFoundationV12 } from "./v0.12/adapt-natal";
import { analyzeAnnualAxesNamPhaiV12 } from "./v0.12/analyze";

type ReasonLayer = "natal" | "decade" | "annual" | "resonance" | "other";

/** @public Giao diện SvelteKit dùng kiểu này. */
export interface ScoreReason {
  layer: ReasonLayer;
  label: string;
  palace: string | null;
  /** Điểm cộng hoặc trừ so với mốc 50; null khi công thức không quy ra điểm được. */
  points: number | null;
  direction: "support" | "pressure";
  /** Độ mạnh tương đối trong danh sách, 0–1. */
  strength: number;
}

export interface ScoreExplanation {
  score: number;
  additive: boolean;
  /** Đã vào Đại Vận nhưng không yếu tố nào của Đại Vận được tính cho mặt này. */
  silentDecade: boolean;
  reasons: ScoreReason[];
}

interface Share { layer: ReasonLayer; label: string; palace: string | null; net: number }

const RELATION: Record<string, string> = {
  same_element: "cùng hành với Mệnh",
  palace_generates_natal: "sinh Mệnh",
  natal_generates_palace: "được Mệnh sinh",
  palace_controls_natal: "khắc Mệnh",
  natal_controls_palace: "bị Mệnh khắc",
};
const MUTAGEN = /^(?:Hóa )?(Lộc|Quyền|Khoa|Kỵ)$/;

/** Đổi mã dữ kiện của engine thành tên đọc được. */
export function factLabel(factId: string): string {
  const [kind, ...rest] = factId.split(":");
  switch (kind) {
    case "star": return rest[rest.length - 1] ?? factId;
    case "principal-dignity": return `${rest[1]} ${(rest[2] ?? "").toLocaleLowerCase("vi")}`.trim();
    case "auxiliary-set": return (rest[2] ?? "").split("+").join(", ");
    case "mf-xf": return `${rest[2]} (${rest[3]})`;
    case "element-relation":
      if (rest[0] === "root-palace") return `Đại Vận về cung ${rest[1] === "menh" ? "Mệnh" : "Thân"}`;
      return `Đại Vận tại ${rest[0]} ${RELATION[rest[3] ?? ""] ?? "xét theo ngũ hành"}`;
    default: {
      const at = rest.findIndex((part) => MUTAGEN.test(part));
      if (at >= 0) {
        const star = rest.find((part, i) => i !== at && /\p{Lu}/u.test(part) && !/^\d/.test(part));
        return `Hóa ${MUTAGEN.exec(rest[at]!)![1]}${star ? ` (${star})` : ""}`;
      }
      return rest.length ? rest[rest.length - 1]! : factId;
    }
  }
}

function resonanceLabel(codes: readonly string[]): string {
  if (codes.some((code) => code.startsWith("temporary-rescue"))) return "Vận năm đỡ cho nền yếu";
  if (codes.some((code) => code.startsWith("temporary-setback"))) return "Vận năm lấn nền tốt";
  return "Các lớp cùng chiều";
}

/** Đổi đóng góp từ đơn vị thô của lớp sang đơn vị net bằng mẫu số mà engine đã dùng. */
const toNet = (items: Share[], divisor: number): Share[] =>
  items.map((item) => ({ ...item, net: divisor > 0 ? item.net / divisor : 0 }));

/** Lớp gốc và Đại Vận: net = (nâng − hạ) / tổng × activation, nên mẫu số là tổng / activation. */
const activationDivisor = (mass: number, activation: number) => (activation > 0 ? mass / activation : 0);

const signed = (direction: string, magnitude: number) =>
  direction === "support" ? magnitude : direction === "pressure" ? -magnitude : 0;

function layerShares(layer: AnnualLayerSignal, name: ReasonLayer, palaceOf: (name?: string) => string | null, divisor: number): Share[] {
  return toNet(
    layer.contributors.map((c) => ({
      layer: name, label: factLabel(c.physicalFactIds[0]?.includes(":") ? c.physicalFactIds[0] : `star:${c.physicalFactIds[0] ?? ""}`),
      palace: palaceOf(c.palaceName), net: signed(c.direction, c.magnitude),
    })),
    divisor,
  );
}

/** Làm tròn 0,1 sao cho tổng đúng bằng phần lệch khỏi 50. */
function roundShares(values: number[], total: number): number[] {
  const tenths = values.map((value) => Math.round(value * 10));
  let gap = Math.round(total * 10) - tenths.reduce((a, b) => a + b, 0);
  const order = values.map((value, i) => ({ i, error: value * 10 - tenths[i]! }));
  while (gap !== 0 && order.length) {
    const step = Math.sign(gap);
    order.sort((a, b) => step * (b.error - a.error));
    tenths[order[0]!.i]! += step; order[0]!.error -= step; gap -= step;
  }
  return tenths.map((value) => value / 10);
}

function explainNamPhai(chart: ChartData, domain: AnnualAxisDomain): ScoreExplanation | null {
  const axis = analyzeAnnualAxesNamPhaiV12(chart).axes[domain];
  const knowledge08 = loadAnnualAxesKnowledgeV08NamPhai();
  if (axis.finalScore === null || !knowledge08.ok) return null;

  const natal = adaptNatalFoundationV12({
    chart, knowledge: loadAnnualAxesKnowledgeV10(), domains: [domain], projectionVariant: axis.projectionVariant,
  }).byDomain[domain].aggregate;
  const natalShares = (natal?.palaceContexts ?? []).flatMap((ctx) =>
    toNet(
      ctx.evidence.filter((e) => e.adjudication === "admitted").map((e) => ({
        layer: "natal" as const, label: e.starName, palace: ctx.palaceName, net: signed(e.polarity, e.magnitudeOrdinal),
      })),
      activationDivisor(ctx.evidenceMass, ctx.activation),
    ).map((share) => ({ ...share, net: share.net * ctx.roleWeight })),
  );

  const w = axis.profileWeights;
  const { axisRawClamp, score: map } = knowledge08.knowledge.pointClasses;
  const layers: [Share[], number, number][] = [
    [natalShares, w.natalFoundation, axis.natal.signedNet],
    [layerShares(axis.decade, "decade", (p) => p ?? null, activationDivisor(axis.decade.supportMass + axis.decade.pressureMass, axis.decade.activation)), w.majorFortune, axis.decade.signedNet],
    [layerShares(axis.annual, "annual", (p) => (p ? `lưu niên ${p}` : null), axisRawClamp.maximum), w.annualTrigger, axis.annual.signedNet],
    [[{ layer: "resonance", label: resonanceLabel(axis.resonance.reasonCodes), palace: null, net: axis.resonance.signedNet }], w.resonance, axis.resonance.signedNet],
  ];
  const total = axis.finalScore - 50;
  // tanh gần tuyến tính quanh 0; khi tổng gần 0 dùng độ dốc tại gốc.
  const slope = (50 * axisRawClamp.maximum) / map.tanhScale;
  const perNet = Math.abs(axis.compositeNet) > 1e-3 ? total / axis.compositeNet : slope;

  const merged = new Map<string, Share>();
  let explained = 0;
  for (const [shares, weight] of layers) for (const share of shares) {
    const points = share.net * weight * perNet;
    explained += points;
    const key = `${share.layer}|${share.label}|${share.palace}`;
    const seen = merged.get(key);
    if (seen) seen.net += points; else merged.set(key, { ...share, net: points });
  }
  const all = [...merged.values()];
  const visible = all.filter((share) => Math.abs(share.net) >= 0.1);
  const small = all.filter((share) => Math.abs(share.net) < 0.1).reduce((sum, share) => sum + share.net, 0) + total - explained;
  if (Math.abs(small) >= 0.05) visible.push({ layer: "other", label: "Yếu tố nhỏ khác", palace: null, net: small });

  const rounded = roundShares(visible.map((share) => share.net), visible.length ? total : 0);
  const reasons = visible
    .map((share, i) => ({ share, points: rounded[i]! }))
    .filter(({ points }) => points !== 0)
    .sort((a, b) => Math.abs(b.points) - Math.abs(a.points));
  const top = Math.max(...reasons.map(({ points }) => Math.abs(points)), 0.1);
  return {
    score: axis.finalScore,
    additive: true,
    silentDecade: axis.decade.availability !== "unavailable" && axis.decade.supportMass + axis.decade.pressureMass === 0,
    reasons: reasons.map(({ share, points }) => ({
      layer: share.layer, label: share.label, palace: share.palace, points,
      direction: points > 0 ? "support" : "pressure", strength: Math.abs(points) / top,
    })),
  };
}

const TC_LAYER: Record<string, ReasonLayer> = { annual: "annual", "major-fortune": "decade", "natal-activated": "natal" };

function explainTrungChau(chart: ChartData, domain: AnnualAxisDomain): ScoreExplanation | null {
  const axis = analyzeTrungChau(chart, { school: "trung-chau" }).axes[domain];
  if (axis.status === "unavailable" || axis.engine !== "v0.2") return null;
  const pick = (drivers: typeof axis.topSupportDrivers, side: "support" | "pressure") =>
    drivers.map((d) => ({
      layer: TC_LAYER[d.layer] ?? ("other" as const), label: factLabel(d.physicalFactId), palace: d.targetPalaceName,
      points: null, direction: side, strength: d.weightedAxes[side],
    }));
  const reasons = [...pick(axis.topSupportDrivers, "support"), ...pick(axis.topPressureDrivers, "pressure")]
    .filter((reason) => reason.strength > 0)
    .sort((a, b) => b.strength - a.strength);
  const top = reasons[0]?.strength ?? 1;
  return { score: axis.score, additive: false, silentDecade: false, reasons: reasons.map((r) => ({ ...r, strength: r.strength / top })) };
}

export function explainAnnualAxis(chart: ChartData, school: School, domain: AnnualAxisDomain): ScoreExplanation | null {
  return school === "nam-phai" ? explainNamPhai(chart, domain) : explainTrungChau(chart, domain);
}
