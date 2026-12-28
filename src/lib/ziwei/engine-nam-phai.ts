import {
  getSmallLimitBranchRing,
} from "./annual-flow";
import {
  parseZiweiCalculationInput,
  withAnnualYear,
  type ZiweiCalculationInput,
} from "./calculation-input";

import {
  BRANCHES,
  PALACE_HAN,
  PALACES_BY_FORWARD_BRANCH,
  STEM_POLARITY,
  applyBrightness,
  fix,
  getPalaceStem,
  locTonIndex as sharedLocTonIndex,
  stemBranchForLunarMonth as sharedStemBranchForLunarMonth,
  stemBranchForSolarDay,
  stemBranchForYear,
  stemForHour,
  type ZiweiWorkingPalace,
} from "./calculation/shared-primitives";
import {
  addChangSheng,
  assignMajorFortunes,
  getCuc,
  getElementRelation,
  getNapAmElement,
  getSoulBody,
  getVoidMarkers,
  getZiweiStart,
} from "./calculation/shared-chart-geometry";
import {
  adjustedLunarMonth,
  assignAnnualFlow,
  calculateThang1,
  getLNDVBase,
} from "./calculation/shared-temporal";
import {
  getTuHoaTargets,
  resolveMutagenRecords,
  resolvePhiFlows,
} from "./calculation/shared-mutagens";
import { NAM_PHAI_MAIN_STARS, NAM_PHAI_RULES } from "./placement/nam-phai";
import { placeStars, type PlacementContext } from "./placement/place-stars";
import { NAM_PHAI_BRIGHTNESS, NAM_PHAI_TU_HOA as TU_HOA } from "./schools/nam-phai-policy";
import {
  solarToLunar,
} from "../calendar/lunar-vn";
import type {
  BirthInput,
  ChartData,
  MutagenRecord,
} from "@/types/chart";

// Bản làm việc nội bộ: stars always present during placement.
type Palace = ZiweiWorkingPalace;

const STAR_ELEMENTS: Record<string, string> = {
  "Tử Vi":"Thổ","Thiên Cơ":"Mộc","Thái Dương":"Hỏa","Vũ Khúc":"Kim","Thiên Đồng":"Thủy","Liêm Trinh":"Hỏa",
  "Thiên Phủ":"Thổ","Thái Âm":"Thủy","Tham Lang":"Thủy","Cự Môn":"Thủy","Thiên Tướng":"Thủy","Thiên Lương":"Mộc","Thất Sát":"Kim","Phá Quân":"Thủy",
  "Tả Phụ":"Thổ","Tả Phù":"Thổ","Hữu Bật":"Thủy","Văn Xương":"Kim","Văn Khúc":"Thủy","Lộc Tồn":"Thổ","Kình Dương":"Kim","Đà La":"Kim",
  "Hóa Lộc":"Mộc","Hóa Quyền":"Mộc","Hóa Khoa":"Thủy","Hóa Kỵ":"Thủy",
  "Thiên Khôi":"Hỏa","Thiên Việt":"Hỏa","Thiên Quan":"Hỏa","Thiên Phúc":"Hỏa","Quốc Ấn":"Thổ","Đường Phù":"Mộc","Thiên Trù":"Thổ",
  "Thiên Mã":"Hỏa","Hoa Cái":"Kim","Đào Hoa":"Mộc","Hồng Loan":"Thủy","Thiên Hỷ":"Thủy","Thiên Khốc":"Kim","Thiên Hư":"Thủy",
  "Cô Thần":"Thổ","Quả Tú":"Thổ","Thiên Đức":"Thổ","Nguyệt Đức":"Thủy","Long Trì":"Thủy","Phượng Các":"Mộc","Phá Toái":"Hỏa",
  "Thiên Hình":"Hỏa","Thiên Riêu":"Thủy","Thiên Y":"Thủy","Thiên Giải":"Hỏa","Địa Giải":"Thổ","Giải Thần":"Mộc",
  "Hỏa Tinh":"Hỏa","Linh Tinh":"Hỏa",
  "Thiên Tài":"Thổ","Thiên Thọ":"Thổ","Thai Phụ":"Kim","Phong Cáo":"Thổ","Địa Không":"Hỏa","Địa Kiếp":"Hỏa","Thiên Không":"Hỏa",
  "Thiên La":"Thổ","Địa Võng":"Thổ","Thiên Sứ":"Thủy","Thiên Thương":"Thủy","Lưu Hà":"Thủy",
  "Tam Thai":"Thủy","Bát Tọa":"Mộc","Ân Quang":"Hỏa","Thiên Quý":"Thổ","Thiên Vu":"Mộc",
  "Bác Sĩ":"Thủy","Lực Sĩ":"Hỏa","Thanh Long":"Thủy","Tiểu Hao":"Hỏa","Tướng Quân":"Mộc","Tấu Thư":"Kim","Phi Liêm":"Hỏa","Hỷ Thần":"Hỏa","Bệnh Phù":"Mộc","Đại Hao":"Hỏa","Phục Binh":"Hỏa","Quan Phủ":"Hỏa",
  "Thái Tuế":"Hỏa","Thiếu Dương":"Hỏa","Tang Môn":"Mộc","Thiếu Âm":"Thủy","Quan Phù":"Hỏa","Tử Phù":"Kim","Tuế Phá":"Hỏa","Long Đức":"Thủy","Bạch Hổ":"Kim","Phúc Đức":"Thổ","Điếu Khách":"Hỏa","Trực Phù":"Kim",
  "Đẩu Quân":"Hỏa","Âm Sát":"Thủy","Tuần":"Hỏa","Triệt":"Kim","Tuần Không":"Hỏa","Triệt Không":"Kim",
  "Kiếp Sát":"Hỏa",
  "Tràng Sinh":"Thủy","Mộc Dục":"Thủy","Quan Đới":"Kim","Lâm Quan":"Kim","Đế Vượng":"Kim","Suy":"Thủy","Bệnh":"Hỏa","Tử":"Hỏa","Mộ":"Thổ","Tuyệt":"Thổ","Thai":"Thổ","Dưỡng":"Mộc"
};

/** @public Required by the ChartEngine boundary — shared calendar ownership. */
export { solarToLunar };

export function stemBranchForLunarMonth(yearStem: string, lunarMonth: number): { stem: string; branch: string } {
  return sharedStemBranchForLunarMonth(yearStem, lunarMonth);
}

/** @public */
export function locTonIndex(stem: string): number {
  return sharedLocTonIndex(stem);
}

export function tuHoaTargets(stem: string): Array<{ mutagen: string; starName: string }> {
  return getTuHoaTargets(TU_HOA, stem);
}

function getSmallLimitStartIndex(yearBranch: string): number {
  if(["Dần","Ngọ","Tuất"].includes(yearBranch)) return BRANCHES.indexOf("Thìn");
  if(["Thân","Tý","Thìn"].includes(yearBranch)) return BRANCHES.indexOf("Tuất");
  if(["Tỵ","Dậu","Sửu"].includes(yearBranch)) return BRANCHES.indexOf("Mùi");
  return BRANCHES.indexOf("Sửu");
}

interface SmallLimitResult {
  palace: Palace;
  startPalace: Palace;
  direction: string;
  directionSign: number;
}

function assignSmallLimits(palaces: Palace[], yearBranch: string, gender: "male" | "female", age: number): SmallLimitResult {
  const startIndex = getSmallLimitStartIndex(yearBranch);
  const directionSign = gender === "male" ? 1 : -1;
  const branchRing = getSmallLimitBranchRing(yearBranch, gender);
  palaces.forEach(palace => {
    palace.isSmallLimitPalace = false;
    palace.smallLimitAges = [];
    palace.smallLimitBranch = branchRing[palace.index];
  });
  for(let offset = 0; offset < 12; offset++){
    const palace = palaces[fix(startIndex + offset * directionSign)];
    if (!palace) continue;
    palace.smallLimitAges = Array.from({length:10}, (_, cycle) => offset + 1 + cycle * 12);
  }
  const activeIndex = fix(startIndex + ((age - 1) % 12) * directionSign);
  // startIndex/activeIndex luôn nằm trong [0,12) do fix(), nên palaces[...] luôn tồn tại.
  const activePalace = palaces[activeIndex]!;
  activePalace.isSmallLimitPalace = true;
  return {
    palace: activePalace,
    startPalace: palaces[startIndex]!,
    direction: directionSign === 1 ? "thuận" : "nghịch",
    directionSign
  };
}

function addMutagenStars(_palaces: Palace[], records: MutagenRecord[], source: string): void {
  records.forEach(record => {
    if(!record.palace) return;
    const layer = record.mutagen === "Kỵ" ? "harm" : "mutagen";
    const isAnnual = source === "annual-mutagen";
    const name = `${isAnnual ? "Lưu " : ""}Hóa ${record.mutagen}`;
    const palace = record.palace as Palace;
    const exists = palace.stars.some(star => star.name === name && star.source === source);
    if(!exists){
      palace.stars.push({
        name,
        layer,
        source,
        mutagen: record.mutagen,
        targetStar: record.starName
      });
    }
  });
}

function buildChartData(input: ZiweiCalculationInput): ChartData {
  const solar = input.solar;
  const timeZone = input.timezone;
  const lunar = solarToLunar(solar.day, solar.month, solar.year, timeZone);
  const birthHourBranch = input.birthHourBranch;
  const {stem:yearStem, branch:yearBranch} = stemBranchForYear(lunar.year);
  const birthMonthPillar = stemBranchForLunarMonth(yearStem, lunar.month);
  const birthDayPillar = stemBranchForSolarDay(solar.day, solar.month, solar.year);
  const birthHourStem = stemForHour(birthDayPillar.stem, birthHourBranch);
  const annualYear = input.annualYear;
  const annual = stemBranchForYear(annualYear);
  const month = lunar.month;
  const day = lunar.day;

  const {menhIndex, thanIndex, hourIndex} = getSoulBody(month, birthHourBranch);
  const menhBranch = BRANCHES[menhIndex] ?? "";
  const cuc = getCuc(yearStem, menhBranch);
  const menhElement = getNapAmElement(yearStem, yearBranch);
  const cucMenhRelation = getElementRelation(menhElement, cuc.element);
  const starts = getZiweiStart(day, cuc.number);
  const yearPolarity = STEM_POLARITY[yearStem] ?? "";
  const direction = (yearPolarity === "Dương" && input.gender === "male") || (yearPolarity === "Âm" && input.gender === "female") ? "thuận" : "nghịch";
  const directionSign: 1 | -1 = direction === "thuận" ? 1 : -1;
  const nominalAge = Math.max(1, annualYear - lunar.year + 1);

  const palaces: Palace[] = BRANCHES.map((branch, index) => {
    const name = PALACES_BY_FORWARD_BRANCH[fix(index - menhIndex)] ?? "";
    return {
      index,
      branch,
      name,
      han: PALACE_HAN[name],
      stem: getPalaceStem(yearStem, index),
      isMenh: index === menhIndex,
      isThan: index === thanIndex,
      stars: []
    };
  });

  const voidMarkers = getVoidMarkers(yearStem, yearBranch);
  const placement: PlacementContext = {
    birthYear: { stem: yearStem, branch: yearBranch },
    viewedYear: annual,
    month,
    day,
    hourIndex,
    directionSign,
    menhIndex,
    thanIndex,
    ziweiIndex: starts.ziweiIndex,
    tianfuIndex: starts.tianfuIndex,
    voidMarkers,
  };
  placeStars(palaces, NAM_PHAI_MAIN_STARS, placement);

  const majorFortunePalace = assignMajorFortunes(palaces, menhIndex, cuc.number, directionSign, nominalAge);
  const smallLimit = assignSmallLimits(palaces, yearBranch, input.gender, nominalAge);
  // Lưu niên đại vận (zigzag trong đại vận) — cung vận của năm xem.
  const luuNienDaiVanIndex = getLNDVBase(majorFortunePalace, nominalAge, directionSign) ?? (smallLimit.palace ? smallLimit.palace.index : null);
  let annualHeadPalace: Palace | null = null;
  if(luuNienDaiVanIndex != null) {
    const target = palaces[luuNienDaiVanIndex];
    if (target) {
      target.isLuuNienDaiVan = true;
      annualHeadPalace = target;
    }
  }

  // Khởi tháng (lưu nguyệt) — flowBase already validated at the input boundary.
  const flowBase = input.flowBase;
  const adjustedMonth = adjustedLunarMonth(month, day, lunar.leap);
  const monthStartIndex = calculateThang1(
    flowBase,
    yearBranch,
    input.gender,
    annual.branch,
    adjustedMonth,
    hourIndex
  );
  const annualFlow = assignAnnualFlow(palaces, annual.branch, month, day, lunar.leap, hourIndex, monthStartIndex, annual.stem);
  if(smallLimit.palace) smallLimit.palace.isAnnualPalace = true;

  placeStars(palaces, NAM_PHAI_RULES, placement);
  addChangSheng(palaces, cuc, directionSign);
  applyBrightness(palaces, NAM_PHAI_BRIGHTNESS);

  const natalMutagens = resolveMutagenRecords(TU_HOA, yearStem, palaces);
  const annualMutagens = resolveMutagenRecords(TU_HOA, annual.stem, palaces, "annual");
  addMutagenStars(palaces, natalMutagens, "natal-mutagen");
  addMutagenStars(palaces, annualMutagens, "annual-mutagen");
  const phiFlows = resolvePhiFlows(TU_HOA, palaces);
  const annualStars = palaces.flatMap(palace => palace.stars.filter(star => star.source === "annual").map(star => ({...star, palace})));
  const starCount = palaces.reduce((sum, palace) => sum + palace.stars.length, 0);
  return {
    solar, lunar, timeZone, birthHourBranch, yearStem, yearBranch,
    birthMonthStem:birthMonthPillar.stem, birthMonthBranch:birthMonthPillar.branch,
    birthDayStem:birthDayPillar.stem, birthDayBranch:birthDayPillar.branch,
    birthHourStem,
    annualYear, annualStem:annual.stem, annualBranch:annual.branch,
    nominalAge, month, day, menhIndex, thanIndex, menhBranch, menhElement,
    cucMenhRelation, cuc, starts, direction, directionSign, yearPolarity,
    palaces, majorFortunePalace, annualPalace:smallLimit.palace,
    smallLimitPalace:smallLimit.palace, smallLimitStartPalace:smallLimit.startPalace,
    smallLimitDirection:smallLimit.direction, taiTuePalace:annualFlow.taiTuePalace,
    annualHeadPalace,
    monthStartPalace:annualFlow.monthStartPalace, monthlyPalaces:annualFlow.months,
    annualMonthSeed:annualFlow.adjustedMonth,
    natalMutagens, annualMutagens, annualStars, phiFlows, voidMarkers, starCount
  };
}

function baseStarName(name: string): string {
  if(name === "Lưu Hà") return name; // sao nguyên cục, "Lưu" là tên không phải tiền tố lưu niên
  return name.replace(/^Lưu\s+/, "");
}

/** @public */
export function elementForStar(name: string): string {
  return STAR_ELEMENTS[baseStarName(name)] || "";
}

function calculate(input: BirthInput): ChartData {
  const validated = parseZiweiCalculationInput(input);
  return buildChartData(validated);
}

/**
 * Pure helper for future multi-year snapshots — does not mutate module state.
 */
export function calculateForAnnualYear(
  input: BirthInput,
  annualYear: number,
): ChartData {
  const validated = withAnnualYear(parseZiweiCalculationInput(input), annualYear);
  return buildChartData(validated);
}

export { calculate };
