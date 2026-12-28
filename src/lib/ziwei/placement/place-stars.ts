import type { ChartVoidMarker } from "@/types/chart";
import {
  addStar,
  addStarAtBranch,
  BRANCHES,
  CYCLE_BRANCHES,
  PALACES_BY_FORWARD_BRANCH,
  type ZiweiWorkingPalace,
} from "../calculation/shared-primitives";
import type { Direction, PalaceAnchor, Place, PlacementRule, Start } from "./types";

interface YearPillar {
  readonly stem: string;
  readonly branch: string;
}

export interface PlacementContext {
  readonly birthYear: YearPillar;
  readonly viewedYear: YearPillar;
  readonly month: number;
  readonly day: number;
  readonly hourIndex: number;
  /** 1 với Dương Nam Âm Nữ, -1 với Âm Nam Dương Nữ. */
  readonly directionSign: 1 | -1;
  readonly menhIndex: number;
  readonly thanIndex: number;
  readonly ziweiIndex: number;
  readonly tianfuIndex: number;
  readonly voidMarkers: readonly ChartVoidMarker[];
}

function sign(direction: Direction, ctx: PlacementContext): number {
  if (direction === "theo") return ctx.directionSign;
  return direction === "nguoc" ? -ctx.directionSign : direction;
}

function palaceIndex(name: PalaceAnchor, ctx: PlacementContext): number {
  if (name === "Thân") return ctx.thanIndex;
  return ctx.menhIndex + PALACES_BY_FORWARD_BRANCH.indexOf(name);
}

function startIndex(start: Start, year: YearPillar, ctx: PlacementContext): number {
  if (typeof start === "string") return BRANCHES.indexOf(start);
  if ("byStem" in start) return BRANCHES.indexOf(start.byStem[year.stem] ?? "");
  if ("byYearBranch" in start) return BRANCHES.indexOf(start.byYearBranch[year.branch] ?? "");
  if ("byMonth" in start) return BRANCHES.indexOf(start.byMonth[ctx.month - 1] ?? "");
  if ("anchor" in start) return start.anchor === "Tử Vi" ? ctx.ziweiIndex : ctx.tianfuIndex;
  const name = ctx.directionSign === -1 ? (start.reversed ?? start.palace) : start.palace;
  return palaceIndex(name, ctx);
}

function indexOfPlace(place: Place, year: YearPillar, ctx: PlacementContext): number {
  const steps = {
    month: ctx.month - 1,
    day: ctx.day - 1,
    hour: ctx.hourIndex,
    yearBranch: CYCLE_BRANCHES.indexOf(year.branch),
  };
  let index = startIndex(place.from, year, ctx) + (place.shift ?? 0);
  for (const [counter, direction] of Object.entries(place.count ?? {})) {
    index += steps[counter as keyof typeof steps] * sign(direction, ctx);
  }
  return index;
}

/** An sao theo đúng thứ tự của bảng; thứ tự này cũng là thứ tự sao trong mỗi cung. */
export function placeStars(
  palaces: ZiweiWorkingPalace[],
  rules: readonly PlacementRule[],
  ctx: PlacementContext,
): void {
  for (const rule of rules) {
    const year = rule.annual ? ctx.viewedYear : ctx.birthYear;
    const prefix = rule.annual ? "Lưu " : "";
    const origin = rule.annual ? "annual" : "natal";
    if ("void" in rule) {
      const marker = ctx.voidMarkers.find((m) => m.type === rule.void);
      marker?.branches.forEach((branch) => addStarAtBranch(palaces, branch, rule.void, rule.layer));
    } else if ("ring" in rule) {
      const base = indexOfPlace(rule.place, year, ctx);
      const step = sign(rule.step, ctx);
      rule.names.forEach((name, offset) => {
        if (rule.only && !rule.only.includes(offset)) return;
        addStar(palaces, base + offset * step, prefix + name, rule.layer, origin);
      });
    } else {
      addStar(palaces, indexOfPlace(rule.place, year, ctx), prefix + rule.star, rule.layer, origin);
    }
  }
}
