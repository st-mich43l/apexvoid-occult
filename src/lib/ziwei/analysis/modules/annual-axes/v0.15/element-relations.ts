import type { ChartData } from "@/types/chart";
import { ELEMENT_CONTROLS, ELEMENT_GENERATES } from "../../../../calculation/shared-primitives";
import { POLICY_V15 } from "../../../knowledge/annual-axes/v0.15";

type Relation = keyof typeof POLICY_V15.elementRelations.points;

interface ElementPair {
  pair: "palace-menh" | "palace-star" | "star-menh";
  star?: string;
  relation: Relation;
}

export interface ElementReading {
  points: number;
  pairs: ElementPair[];
}

const BRANCH: Readonly<Record<string, string>> = POLICY_V15.branchElements;
const STAR: Readonly<Record<string, string>> = POLICY_V15.mainStarElements;

/** Quan hệ của `other` với `mine`, nhìn từ phía `mine`. */
export function relationTo(mine: string, other: string): Relation {
  if (mine === other) return "same";
  if (ELEMENT_GENERATES[other] === mine) return "generatesMe";
  if (ELEMENT_GENERATES[mine] === other) return "iGenerate";
  return ELEMENT_CONTROLS[mine] === other ? "iControl" : "controlsMe";
}

/**
 * Ngũ hành của cung nhập hạn theo Tân Biên: cung với Mệnh, cung với chính tinh,
 * chính tinh với Mệnh. Lấy trung bình ba cặp; cung vô chính diệu chỉ xét cung
 * với Mệnh. Luôn dùng hành của Mệnh, không đổi sang Cục.
 */
export function readElements(chart: ChartData, palaceIndex: number): ElementReading {
  const palace = chart.palaces.find(({ index }) => index === palaceIndex);
  if (!palace) throw new Error(`missing palace ${palaceIndex}`);
  const seat = BRANCH[palace.branch]!;
  const menh = chart.menhElement;
  const stars = (palace.stars ?? []).filter(({ layer }) => layer === "major");
  const pairs: ElementPair[] = [
    { pair: "palace-menh", relation: relationTo(menh, seat) },
    ...stars.flatMap(({ name }): ElementPair[] => [
      { pair: "palace-star", star: name, relation: relationTo(STAR[name]!, seat) },
      { pair: "star-menh", star: name, relation: relationTo(menh, STAR[name]!) },
    ]),
  ];
  // Hai chính tinh đồng cung chia đôi phần của mình để mỗi loại cặp nặng như nhau.
  const { points, strength } = POLICY_V15.elementRelations;
  const kinds = stars.length > 0 ? 3 : 1;
  const total = pairs.reduce(
    (sum, { star, relation }) => sum + points[relation] / (star ? stars.length : 1),
    0,
  );
  return { points: (strength * total) / kinds, pairs };
}
