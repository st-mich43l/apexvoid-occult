import type { ChartData, ChartPalace, ChartStar } from "@/types/chart";
import { POLICY_V15 } from "../../../knowledge/annual-axes/v0.15";
import type { TransformationHit } from "./transformations";

type FrameRole = "self" | "opposite" | "trine";

interface PalaceFact {
  star: string;
  palace: string;
  role: FrameRole;
  /** Điểm đã nhân trọng số của cung trong tam phương tứ chính. */
  points: number;
  main: boolean;
  /** Chính tinh mượn từ cung đối diện khi cung vô chính diệu. */
  borrowed?: true;
  /** Trạng thái của Tứ Hóa trong Trung Châu, vd. Hóa Lộc bị phá thì 0 điểm. */
  state?: TransformationHit["state"];
}

export interface PalaceReading {
  palaceIndex: number;
  value: number;
  facts: PalaceFact[];
}

const FRAME: ReadonlyArray<readonly [offset: number, role: FrameRole]> = [
  [0, "self"],
  [6, "opposite"],
  [4, "trine"],
  [8, "trine"],
];
const SUPPORT = new Set(POLICY_V15.supportStars);
const PRESSURE = new Set(POLICY_V15.pressureStars);
const BRIGHTNESS: Readonly<Record<string, number | string>> = POLICY_V15.brightnessPoints;
const FLOW_PREFIX = "Lưu ";

function at(chart: ChartData, index: number): ChartPalace {
  const palace = chart.palaces.find((p) => p.index === ((index % 12) + 12) % 12);
  if (!palace) throw new Error(`missing palace ${index}`);
  return palace;
}

const mainStars = (palace: ChartPalace): ChartStar[] =>
  (palace.stars ?? []).filter(({ layer }) => layer === "major");

function brightnessPoints(star: ChartStar): number {
  const points = BRIGHTNESS[star.brightness ?? ""];
  return typeof points === "number" ? points : 0;
}

/** +1 sao nâng, −1 sao hạ, 0 sao không xét. */
function starDirection(name: string): -1 | 0 | 1 {
  if (SUPPORT.has(name)) return 1;
  return PRESSURE.has(name) ? -1 : 0;
}

/**
 * Đọc một cung theo tam phương tứ chính: chính tinh theo miếu hãm trước, rồi
 * trợ tinh, sát tinh và Tứ Hóa. `flowStrength` 0 nghĩa là bỏ sao lưu. Có
 * `transformations` thì Tứ Hóa chỉ lấy từ đó, không lấy từ sao trên lá số.
 */
export function readPalace(
  chart: ChartData,
  palaceIndex: number,
  options: {
    flowStrength?: number;
    transformations?: readonly TransformationHit[];
    /** Trợ tinh mà lĩnh vực này không thích gặp: tính là sao hạ. */
    unwelcome?: readonly string[];
  } = {},
): PalaceReading {
  const { flowStrength = 0, transformations, unwelcome = [] } = options;
  const facts: PalaceFact[] = [];

  for (const [offset, role] of FRAME) {
    const palace = at(chart, palaceIndex + offset);
    const weight = POLICY_V15.frameWeights[role];
    const own = mainStars(palace);
    const seated = own.length > 0 ? own : mainStars(at(chart, palace.index + 6));
    for (const star of seated) {
      facts.push({
        star: star.name,
        palace: palace.name,
        role,
        points: (weight * brightnessPoints(star)) / seated.length,
        main: true,
        ...(own.length === 0 ? { borrowed: true as const } : {}),
      });
    }

    for (const star of palace.stars ?? []) {
      if (transformations && star.name.includes("Hóa ")) continue;
      const flowing = star.name.startsWith(FLOW_PREFIX);
      const direction = starDirection(flowing ? star.name.slice(FLOW_PREFIX.length) : star.name);
      const sign = unwelcome.includes(star.name) ? -1 : 1;
      const points = sign * weight * direction * (flowing ? flowStrength : 1);
      if (points !== 0) facts.push({ star: star.name, palace: palace.name, role, points, main: false });
    }

    for (const hit of transformations ?? []) {
      if (hit.palaceIndex !== palace.index) continue;
      facts.push({
        star: hit.name,
        palace: palace.name,
        role,
        points: weight * hit.points,
        main: false,
        state: hit.state,
      });
    }
  }

  return { palaceIndex: at(chart, palaceIndex).index, value: facts.reduce((sum, { points }) => sum + points, 0), facts };
}
