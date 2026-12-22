import { calculateBaziPillars } from "./pillars";
import { getHiddenStems } from "./hidden-stems";
import { getTenGod } from "./ten-gods";
import { getLuckPillars, type LuckPillar } from "./luck-pillars";
import type { BaziChart } from "./types";
import { type BaziConventions, DEFAULT_CONVENTIONS } from "./conventions";
import { getLifeStage } from "./life-stages";
import { getNayin } from "./nayin";
import { getVoids, isVoid } from "./voids";
import { getConceptionPillar, getLifePalace } from "./derived-pillars";
import { getSymbolicStars, type SymbolicStar } from "./symbolic-stars";
import { BRANCHES, type Pillar } from "../calendar/sexagenary";
import { isAfterZhongQi } from "../calendar/solar-terms";
import { type AnnualYear, getAnnualYears } from "./annual-years";
import { buildCivilCalendarDisplay } from "./civil-display";

export interface BaziPillarDetail {
  pillar: Pillar;
  nayin: string;
  isVoid: boolean;
  tenGod: string; // Đối với Can
  lifeStage: string;
  hiddenStems: { stem: string; type: string; tenGod: string }[];
  stars: SymbolicStar[];
}

export interface DerivedPillarDetail {
  name: string;
  pillar: Pillar;
  nayin: string;
  stars: SymbolicStar[];
}

export interface BaziFullChart extends BaziChart {
  details: {
    year: BaziPillarDetail;
    month: BaziPillarDetail;
    day: BaziPillarDetail;
    hour: BaziPillarDetail;
  };
  voids: [string, string]; // Tuần Không từ Trụ Ngày
  derived: {
    conception: DerivedPillarDetail; // Thai Nguyên
    lifePalace: DerivedPillarDetail; // Mệnh Cung
  };
  luck: {
    startAgeYear: number;
    startAgeMonth: number;
    startAgeDay: number;
    startDate: Date;
    pillars: LuckPillar[];
    annualYears: AnnualYear[];
  };
}

/**
 * Tính toàn bộ lá số Bát Tự chi tiết.
 */
export function generateBaziChart(
  date: Date,
  longitude: number,
  utcOffsetMinutes: number,
  gender: "M" | "F",
  conventions: BaziConventions = DEFAULT_CONVENTIONS
): BaziFullChart {
  const chart = calculateBaziPillars(date, longitude, utcOffsetMinutes, gender, conventions);
  const dayMaster = chart.day.stem;

  const lifeStageStem = (pillar: Pillar, slot: "year" | "month" | "day" | "hour"): string => {
    const mode = conventions.lifeStageMode;
    if (mode === "selfSit") return pillar.stem;
    if (mode === "outerSelfSit" && (slot === "year" || slot === "month")) return pillar.stem;
    return dayMaster;
  };

  const buildPillarDetail = (
    pillar: Pillar,
    slot: "year" | "month" | "day" | "hour",
  ): BaziPillarDetail => {
    const isDayPillar = slot === "day";
    const hidden = getHiddenStems(pillar.branch).map(h => ({
      stem: h.stem,
      type: h.type,
      tenGod: getTenGod(dayMaster, h.stem)
    }));

    return {
      pillar,
      nayin: getNayin(pillar),
      isVoid: isDayPillar ? false : isVoid(pillar.branch, chart.day), // Ngày thì không tự Không Vong của chính nó
      tenGod: isDayPillar ? "Nhật Chủ" : getTenGod(dayMaster, pillar.stem),
      lifeStage: getLifeStage(lifeStageStem(pillar, slot), pillar.branch, conventions),
      hiddenStems: hidden,
      stars: getSymbolicStars(pillar.branch, chart.day, chart.year, conventions)
    };
  };

  const conceptionPillar = getConceptionPillar(chart.month);
  const lifePalaceMonth = conventions.lifePalaceMonth === "zhongQi" && isAfterZhongQi(date)
    ? BRANCHES[(BRANCHES.indexOf(chart.month.branch) + 1) % 12]!
    : chart.month.branch;
  const lifePalacePillar = getLifePalace(chart.year.stem, lifePalaceMonth, chart.hour.branch);

  const luckInfo = getLuckPillars(date, chart.month, chart.isYangGender, dayMaster, conventions);

  // Khởi tạo BaziFullChart tạm thời (để truyền vào getAnnualYears)
  const tempChart: BaziFullChart = {
    ...chart,
    metadata: {
      ...chart.metadata,
      civil: buildCivilCalendarDisplay(date, utcOffsetMinutes, chart.hour.branch),
    },
    details: {
      year: buildPillarDetail(chart.year, "year"),
      month: buildPillarDetail(chart.month, "month"),
      day: buildPillarDetail(chart.day, "day"),
      hour: buildPillarDetail(chart.hour, "hour")
    },
    voids: getVoids(chart.day),
    derived: {
      conception: {
        name: "Thai Nguyên",
        pillar: conceptionPillar,
        nayin: getNayin(conceptionPillar),
        stars: getSymbolicStars(conceptionPillar.branch, chart.day, chart.year, conventions)
      },
      lifePalace: {
        name: "Mệnh Cung",
        pillar: lifePalacePillar,
        nayin: getNayin(lifePalacePillar),
        stars: getSymbolicStars(lifePalacePillar.branch, chart.day, chart.year, conventions)
      }
    },
    luck: {
      startAgeYear: luckInfo.startAgeYear,
      startAgeMonth: luckInfo.startAgeMonth,
      startAgeDay: luckInfo.startAgeDay,
      startDate: luckInfo.startDate,
      pillars: luckInfo.luckPillars,
      annualYears: [] // sẽ gắn sau
    }
  };

  const annualYears = getAnnualYears(tempChart, undefined, undefined, conventions);
  tempChart.luck.annualYears = annualYears;

  return tempChart;
}
