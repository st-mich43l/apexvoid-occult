import { type BaziConventions, DEFAULT_CONVENTIONS } from "./conventions";
import type { BaziFullChart } from "./bazi-engine";
import { calculateElementStrength, type ElementStrength } from "./element-strength";
import { getMonthClimate } from "./month-climate";
import { normalizeEarthlyBranch } from "../calendar/domain-tokens";
import {
  type Element,
  ELEMENTS,
  getElement,
  getGeneratedByElement,
  getGeneratingElement,
  getOvercomeByElement,
  getOvercomingElement,
} from "./elements";

/**
 * Phương pháp lấy Dụng Thần (Tử Bình).
 * Nguồn khung phân loại: *Tử Bình Chân Thuyên* / chú Xu Lạc Ngô —
 * năm pháp Phù Ức · Bệnh Dược · Điều Hậu · Chuyên Vượng · Thông Quan.
 * Engine chỉ implement các nhánh có quy tắc đóng được; Bệnh Dược chưa có.
 */
type YongShenMethod =
  | "phu-uc"
  | "dieu-hau"
  | "thong-quan"
  | "chuyen-vuong";

export interface YongShenResult {
  method: YongShenMethod;
  methodLabel: string;
  dayMasterVerdict: "vượng" | "trung hòa" | "nhược";
  dungThan: Element[];
  hyThan: Element[];
  kyThan: Element[];
  reasoning: string[];
  /** "chưa kết luận": đổi trọng số trong biên cho phép là Dụng Thần đổi, có dấu hiệu Tòng, hoặc nguồn bất đồng. */
  confidence: "rõ ràng" | "cần cân nhắc" | "chưa kết luận";
  /** Kết quả thử lệch trọng số (chỉ có khi gọi qua `analyzeYongShen`). */
  stability?: { agree: number; total: number; alternatives: Element[][] };
  /** Các cửa đã xét trong pipeline (để minh bạch UI). */
  pipelineNotes: string[];
}

export function determineYongShen(
  strength: ElementStrength,
  monthBranch: string,
  conventions: BaziConventions = DEFAULT_CONVENTIONS,
): YongShenResult {
  const pipelineNotes: string[] = [];
  const cfg = conventions.yongShenPipeline;

  if (cfg.chuyenVuongEnabled) {
    const chuyen = tryChuyenVuong(strength, cfg);
    if (chuyen) {
      return {
        ...chuyen,
        pipelineNotes: [
          ...pipelineNotes,
          "Cửa Chuyên Vượng: khớp — dừng pipeline (thuận thế, không nghịch cục).",
        ],
      };
    }
    pipelineNotes.push("Cửa Chuyên Vượng: không khớp.");
  }

  const verdict = strength.dayMasterStrength.verdict;
  if (cfg.thongQuanEnabled && verdict === "trung hòa") {
    const thong = tryThongQuan(strength, cfg);
    if (thong) {
      return {
        ...thong,
        pipelineNotes: [
          ...pipelineNotes,
          "Cửa Phù Ức: Nhật Chủ trung hòa, không kết luận.",
          "Cửa Thông Quan: khớp — dừng pipeline (cầu nối hai hành đối địch).",
        ],
      };
    }
    pipelineNotes.push("Cửa Thông Quan: không khớp.");
  } else if (cfg.thongQuanEnabled) {
    pipelineNotes.push("Cửa Thông Quan: không xét vì Nhật Chủ đã lệch rõ về vượng hoặc nhược.");
  }

  const base = determineYongShenPhuUc(strength, monthBranch, conventions);
  return {
    ...base,
    pipelineNotes: [
      ...pipelineNotes,
      `Cửa Phù Ức / Điều Hậu: dùng ${base.methodLabel}.`,
    ],
  };
}

/** Các bộ trọng số lệch ±delta, mỗi lần chỉ đổi một trọng số. */
function weightVariants(conventions: BaziConventions): BaziConventions[] {
  const w = conventions.elementWeights;
  return [1 - conventions.stabilityDelta, 1 + conventions.stabilityDelta].flatMap((k) => [
    { ...w, heavenlyStem: w.heavenlyStem * k },
    { ...w, monthBranchMultiplier: w.monthBranchMultiplier * k },
    { ...w, hiddenStems: { ...w.hiddenStems, "Trung khí": w.hiddenStems["Trung khí"] * k } },
    { ...w, hiddenStems: { ...w.hiddenStems, "Dư khí": w.hiddenStems["Dư khí"] * k } },
  ]).map((elementWeights) => ({ ...conventions, elementWeights }));
}

const keyOf = (elements: Element[]) => [...elements].sort().join("+");

/**
 * Điểm vào chính: tính vượng nhược, lấy Dụng Thần, rồi thử lại với từng trọng số
 * lệch ±20%. Trọng số là heuristic, nên kết quả đổi theo chúng thì chưa phải kết luận.
 */
export function analyzeYongShen(
  chart: BaziFullChart,
  conventions: BaziConventions = DEFAULT_CONVENTIONS,
): { strength: ElementStrength; yongShen: YongShenResult } {
  const strength = calculateElementStrength(chart, conventions);
  const base = determineYongShen(strength, chart.month.branch, conventions);
  const results = weightVariants(conventions).map((variant) =>
    determineYongShen(calculateElementStrength(chart, variant), chart.month.branch, variant),
  );
  const changed = results.filter((r) => keyOf(r.dungThan) !== keyOf(base.dungThan));
  const alternatives = [...new Map(changed.map((r) => [keyOf(r.dungThan), r.dungThan])).values()];
  const stability = { agree: results.length - changed.length, total: results.length, alternatives };
  if (changed.length === 0) return { strength, yongShen: { ...base, stability } };

  const pct = Math.round(conventions.stabilityDelta * 100);
  return {
    strength,
    yongShen: {
      ...base,
      stability,
      confidence: "chưa kết luận",
      reasoning: [
        ...base.reasoning,
        `Chưa kết luận: khi đổi từng trọng số ±${pct}%, ${changed.length}/${results.length} lần thử cho Dụng Thần khác (${alternatives.map((a) => a.join(", ")).join(" hoặc ")}).`,
      ],
    },
  };
}

/** Canonical Bát Tự branches (Tị, not Zi Wei Tỵ). */
const WINTER_BRANCHES = new Set(["Hợi", "Tý", "Sửu"]);
const SUMMER_BRANCHES = new Set(["Tị", "Ngọ", "Mùi"]);

/**
 * Điều Hậu (Hàn Noãn) — tham chiếu khi Phù Ức không kết luận (trung hòa).
 * Ưu tiên bảng Can × tháng của *Cùng Thông Bảo Giám*. Khi thiếu Can ngày thì chỉ
 * theo mùa: Đông → Hỏa, Hạ → Thủy, Xuân/Thu để trống vì không đủ dữ kiện.
 */
function determineDieuHauFallback(
  monthBranch: string,
  dayStem: string | undefined,
): { dungThan: Element[]; hyThan: Element[]; reasoning: string[]; disputed: boolean } {
  // Normalize Zi Wei alias "Tỵ" → canonical "Tị" before season tables.
  const branch = normalizeEarthlyBranch(monthBranch) ?? monthBranch;
  const cell = dayStem ? getMonthClimate(dayStem, branch) : null;
  if (cell) {
    const first = getElement(cell.stems[0]!);
    const other = cell.disputedFirst ? getElement(cell.disputedFirst) : null;
    const dungThan = other ? [first, other] : [first];
    const hyThan = [...new Set(cell.stems.slice(1).map(getElement))].filter((e) => !dungThan.includes(e));
    return {
      dungThan,
      hyThan,
      disputed: other !== null,
      reasoning: [
        `Điều Hậu (Cùng Thông Bảo Giám): ${dayStem} sinh tháng ${branch}, thứ tự Can cần dùng là ${cell.stems.join(", ")} — thiên về ${first}.`,
        ...(other ? [`Hai bản đối chiếu không thống nhất ở ô này: toàn văn nêu ${cell.disputedFirst} (${other}) trước. Cần thầy xác nhận.`] : []),
      ],
    };
  }

  if (WINTER_BRANCHES.has(branch)) {
    return {
      dungThan: ["Hỏa"],
      hyThan: [],
      disputed: false,
      reasoning: [
        `Điều Hậu: tháng sinh (chi ${branch}) thuộc mùa Đông, khí hậu hàn lạnh — tham chiếu thiên về Hỏa để sưởi ấm cục diện.`,
      ],
    };
  }
  if (SUMMER_BRANCHES.has(branch)) {
    return {
      dungThan: ["Thủy"],
      hyThan: [],
      disputed: false,
      reasoning: [
        `Điều Hậu: tháng sinh (chi ${branch}) thuộc mùa Hạ, khí hậu viêm nhiệt — tham chiếu thiên về Thủy để giải nhiệt cục diện.`,
      ],
    };
  }
  return {
    dungThan: [],
    hyThan: [],
    disputed: true,
    reasoning: [`Điều Hậu: tháng ${branch} thuộc mùa Xuân/Thu, cần Can ngày mới tra được bảng; chưa kết luận.`],
  };
}

/**
 * Chuyên Vượng (專旺): một hành (đúng Nhật Chủ) áp đảo, hành khắc NC yếu —
 * thuận thế và tiết khí, không lấy hành khắc nghịch cục làm Dụng.
 * Heuristic đóng: % hành NC ≥ ngưỡng và % hành khắc NC ≤ trần.
 */
function tryChuyenVuong(
  strength: ElementStrength,
  cfg: BaziConventions["yongShenPipeline"],
): YongShenResult | null {
  const dm = strength.dayMasterElement;
  const dmPct = strength.normalized[dm] ?? 0;
  const counter = getOvercomeByElement(dm);
  const counterPct = strength.normalized[counter] ?? 0;

  if (dmPct < cfg.chuyenVuongDominantPct) return null;
  if (counterPct > cfg.chuyenVuongCounterMaxPct) return null;

  const generating = getGeneratedByElement(dm); // Ấn
  const generated = getGeneratingElement(dm); // Thực/Thương

  const reasoning: string[] = [
    `Nhật Chủ là ${dm}; hành ${dm} chiếm ${dmPct}% lực ngũ hành, hành khắc Nhật Chủ (${counter}) chỉ ${counterPct}%.`,
    "Theo pháp Chuyên Vượng: thế quá vượng nên tiết chứ không nên khắc (Trích Thiên Tủy Xiển Vi: «旺之極者，宜洩而不宜剋»).",
    `Dụng Thần thiên về ${generated} (Thực/Thương — tiết khí thuận) và ${dm} (Tỷ/Kiếp — thuận thế).`,
    `Hỷ Thần thiên về ${generating} (Ấn).`,
    `Kỵ Thần thiên về ${counter} (Quan/Sát — nghịch thế).`,
  ];

  return {
    method: "chuyen-vuong",
    methodLabel: "Pháp Chuyên Vượng",
    dayMasterVerdict: strength.dayMasterStrength.verdict,
    dungThan: [generated, dm],
    hyThan: [generating],
    kyThan: [counter],
    reasoning,
    confidence:
      dmPct >= cfg.chuyenVuongDominantPct + 8 ? "rõ ràng" : "cần cân nhắc",
    pipelineNotes: [],
  };
}

/**
 * Thông Quan (通關): hai hành khắc nhau cùng mạnh — lấy hành cầu nối (sinh từ
 * hành khắc → sinh sang hành bị khắc). Ví dụ Mộc khắc Thổ → Hỏa thông quan.
 */
function tryThongQuan(
  strength: ElementStrength,
  cfg: BaziConventions["yongShenPipeline"],
): YongShenResult | null {
  type Pair = {
    attacker: Element;
    victim: Element;
    bridge: Element;
    eachMin: number;
    combined: number;
  };

  const candidates: Pair[] = [];
  for (const attacker of ELEMENTS) {
    const victim = getOvercomingElement(attacker);
    const a = strength.normalized[attacker] ?? 0;
    const v = strength.normalized[victim] ?? 0;
    const eachMin = Math.min(a, v);
    const combined = a + v;
    if (eachMin < cfg.thongQuanMinEachPct) continue;
    if (combined < cfg.thongQuanMinCombinedPct) continue;
    const bridge = getGeneratingElement(attacker);
    if (bridge === attacker || bridge === victim) continue;
    candidates.push({ attacker, victim, bridge, eachMin, combined });
  }

  if (candidates.length === 0) return null;

  candidates.sort(
    (x, y) => y.eachMin - x.eachMin || y.combined - x.combined,
  );
  const best = candidates.at(0);
  if (!best) return null;
  const dm = strength.dayMasterElement;

  const reasoning: string[] = [
    `Nhật Chủ là ${dm}; phát hiện cặp đối địch ${best.attacker} (${strength.normalized[best.attacker]}%) khắc ${best.victim} (${strength.normalized[best.victim]}%).`,
    `Theo pháp Thông Quan: lấy hành cầu nối ${best.bridge} (${best.attacker} sinh ${best.bridge} sinh ${best.victim}) để hóa xung đột.`,
    `Dụng Thần thiên về ${best.bridge}.`,
  ];

  // Hỷ: hành sinh trợ cầu nối. Kỵ: không gán cứng hai phe đối địch làm Kỵ
  // (có thể cần giữ cân) — để trống + nói rõ trong reasoning.
  const bridgeSupport = getGeneratedByElement(best.bridge);
  reasoning.push(
    `Hỷ Thần thiên về ${bridgeSupport} (sinh trợ cầu nối). Hai hành ${best.attacker}/${best.victim} là lực đối địch cần thông, không gắn nhãn Kỵ tuyệt đối.`,
  );

  return {
    method: "thong-quan",
    methodLabel: "Pháp Thông Quan",
    dayMasterVerdict: strength.dayMasterStrength.verdict,
    dungThan: [best.bridge],
    hyThan: [bridgeSupport],
    kyThan: [],
    reasoning,
    confidence:
      best.eachMin >= cfg.thongQuanMinEachPct + 5 ? "rõ ràng" : "cần cân nhắc",
    pipelineNotes: [],
  };
}

function determineYongShenPhuUc(
  strength: ElementStrength,
  monthBranch: string,
  conventions: BaziConventions,
): YongShenResult {
  const dm = strength.dayMasterElement;
  const verdict = strength.dayMasterStrength.verdict;
  const reasoning: string[] = [];

  const generating = getGeneratedByElement(dm); // Ấn
  const overcoming = getOvercomingElement(dm); // Tài
  const overcomeBy = getOvercomeByElement(dm); // Quan/Sát
  const generated = getGeneratingElement(dm); // Thực/Thương

  reasoning.push(
    `Nhật Chủ là ${dm}, điểm số sinh trợ (Tỷ Kiếp + Ấn) đạt ${strength.dayMasterStrength.scorePercentage}%.`,
  );
  const support = strength.support;
  if (support) {
    reasoning.push(
      `Căn cứ: ${support.season ? "đắc lệnh" : "không đắc lệnh"}; ${support.roots.length ? `thông căn ở trụ ${support.roots.join(", ")}` : "không thông căn"}; ${support.stems}/3 Can còn lại sinh trợ.`,
    );
  }

  let dungThan: Element[] = [];
  let hyThan: Element[] = [];
  let kyThan: Element[] = [];
  let confidence: YongShenResult["confidence"] = "rõ ràng";

  if (verdict === "nhược") {
    reasoning.push("Cục diện Nhật Chủ Nhược, cần sinh trợ (Phù) để cân bằng.");
    dungThan = [generating];
    hyThan = [dm];
    kyThan = [generated, overcoming, overcomeBy];
    reasoning.push(`Dụng Thần (Hành sinh trợ chính): ${generating} (Ấn).`);
    reasoning.push(`Hỷ Thần (Hành tương trợ phụ): ${dm} (Tỷ/Kiếp).`);
    reasoning.push(
      `Kỵ Thần (Hành làm hao tổn hoặc khắc chế): ${generated} (Thực/Thương), ${overcoming} (Tài), ${overcomeBy} (Quan/Sát).`,
    );
  } else if (verdict === "vượng") {
    reasoning.push("Cục diện Nhật Chủ Vượng, cần tiết chế (Ức) để cân bằng.");
    // Vượng do Ấn nhiều thì xét Tài trước (印多用財); do Tỷ Kiếp thì xét Thực Thương trước.
    const sealHeavy = (strength.normalized[generating] ?? 0) > (strength.normalized[dm] ?? 0);
    dungThan = sealHeavy ? [overcoming, generated] : [generated, overcoming];
    hyThan = [overcomeBy];
    kyThan = [generating, dm];
    reasoning.push(
      `Dụng Thần (Hành làm hao tổn Nhật Chủ): ${generated} (Thực/Thương), ${overcoming} (Tài).`,
    );
    reasoning.push(`Hỷ Thần (Hành chế ngự Nhật Chủ): ${overcomeBy} (Quan/Sát).`);
    reasoning.push(
      `Kỵ Thần (Hành sinh trợ thêm): ${generating} (Ấn), ${dm} (Tỷ/Kiếp).`,
    );
  } else {
    reasoning.push("Cục diện Nhật Chủ Trung Hòa, chưa lệch hẳn về bên nào.");
    reasoning.push(
      "Dụng Thần theo pháp Phù Ức không thật sự rõ ràng ở trạng thái này. Chuyển sang tham chiếu Điều Hậu.",
    );
    confidence = "cần cân nhắc";

    const dieuHau = determineDieuHauFallback(monthBranch, strength.dayMasterStem);
    dungThan = dieuHau.dungThan;
    hyThan = dieuHau.hyThan;
    if (dieuHau.disputed) confidence = "chưa kết luận";
    reasoning.push(...dieuHau.reasoning);
  }

  const p = strength.dayMasterStrength.scorePercentage;
  const { weakBelow, strongAbove } = conventions.strengthBand;
  if (verdict !== "trung hòa" && Math.min(Math.abs(p - weakBelow), Math.abs(p - strongAbove)) < 5) {
    confidence = "cần cân nhắc";
    reasoning.push(`Lưu ý: tỷ lệ ${p}% gần dải trung hòa (${weakBelow}–${strongAbove}%), cần cân nhắc kỹ lưỡng.`);
  }
  if (support && support.roots.length === 0 && p <= conventions.followMaxPct) {
    confidence = "chưa kết luận";
    reasoning.push(
      `Có dấu hiệu Tòng: Nhật Chủ không thông căn và trợ lực chỉ ${p}%. Nếu thầy xác nhận thành cục Tòng thì Dụng Thần đảo ngược, không theo Phù Ức.`,
    );
  }

  const usingDieuHau = verdict === "trung hòa";

  return {
    method: usingDieuHau ? "dieu-hau" : "phu-uc",
    methodLabel: usingDieuHau ? "Pháp Điều Hậu (tham chiếu)" : "Pháp Phù Ức",
    dayMasterVerdict: verdict,
    dungThan,
    hyThan,
    kyThan,
    reasoning,
    confidence,
    pipelineNotes: [],
  };
}
