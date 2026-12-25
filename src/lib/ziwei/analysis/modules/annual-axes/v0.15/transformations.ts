import type { ChartData, MutagenRecord } from "@/types/chart";
import { POLICY_V15 } from "../../../knowledge/annual-axes/v0.15";

type HoaLayer = "natal" | "decade" | "year";
type HoaState = "own" | "secondary" | "met" | "broken";

export interface TransformationHit {
  /** Tên hiển thị: Hóa Lộc, ĐV Hóa Lộc, Lưu Hóa Lộc. */
  name: string;
  star: string;
  palaceIndex: number;
  /** Điểm trước khi nhân trọng số của cung. */
  points: number;
  state: HoaState;
}

interface Hoa {
  level: number;
  mutagen: string;
  star: string;
  palaceIndex: number;
}

const LEVELS: readonly HoaLayer[] = ["natal", "decade", "year"];
const PREFIX = ["", "ĐV ", "Lưu "] as const;
const FRAME_OFFSETS = [0, 4, 6, 8];

const offset = (a: Hoa, b: Hoa) => (((a.palaceIndex - b.palaceIndex) % 12) + 12) % 12;

/** Hóa của tầng sau chạm vào `hoa`: cùng cung, xung chiếu, hoặc cùng loại trong tam phương tứ chính. */
function isMet(hoa: Hoa, all: readonly Hoa[]): boolean {
  return all.some((other) => {
    if (other.level <= hoa.level) return false;
    const distance = offset(other, hoa);
    if (distance === 0 || distance === 6) return true;
    return other.mutagen === hoa.mutagen && FRAME_OFFSETS.includes(distance);
  });
}

/** Hóa Lộc bị Hóa Kỵ của tầng liền kề phá: ở cung đối diện, hoặc trên chính sao ấy. */
function isBroken(hoa: Hoa, all: readonly Hoa[]): boolean {
  if (hoa.mutagen !== "Lộc") return false;
  return all.some((other) =>
    other.mutagen === "Kỵ" &&
    Math.abs(other.level - hoa.level) === 1 &&
    (offset(other, hoa) === 6 || other.star === hoa.star));
}

/**
 * Tứ Hóa có hiệu lực khi xét `layer`, theo Vương Đình Chi. Hóa của chính tầng
 * ấy là chính, tầng liền trước là phụ, tầng xa hơn chỉ tính khi bị chạm tới.
 * Song Lộc, song Kỵ tự có: mỗi Hóa bị chạm đều tính đủ điểm.
 */
export function transformationsFor(chart: ChartData, layer: HoaLayer): TransformationHit[] {
  const target = LEVELS.indexOf(layer);
  const tables: Array<readonly MutagenRecord[] | undefined> = [
    chart.natalMutagens,
    chart.majorMutagens,
    chart.annualMutagens,
  ];
  const all = tables.slice(0, target + 1).flatMap((table, level) =>
    (table ?? []).flatMap(({ mutagen, starName, palace }): Hoa[] =>
      palace ? [{ level, mutagen, star: starName, palaceIndex: palace.index }] : []),
  );
  const policy = POLICY_V15.trungChauTransformations;

  return all.flatMap((hoa) => {
    const age = target - hoa.level;
    let state: HoaState = age === 0 ? "own" : "secondary";
    let strength = [policy.own, policy.previousLayer, policy.olderLayer][age]!;
    if (age > 0 && isMet(hoa, all)) [state, strength] = ["met", policy.whenMet];
    if (isBroken(hoa, all)) [state, strength] = ["broken", policy.brokenLoc];
    if (strength === 0 && state !== "broken") return [];
    return [{
      name: `${PREFIX[hoa.level]}Hóa ${hoa.mutagen}`,
      star: hoa.star,
      palaceIndex: hoa.palaceIndex,
      points: hoa.mutagen === "Kỵ" ? -strength : strength,
      state,
    }];
  });
}
