import { natalLunarMonth } from "./schools/leap-month-policy";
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
  cycleBranchToIndex,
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
import { placeStars, type PlacementContext } from "./placement/place-stars";
import { TRUNG_CHAU_MAIN_STARS, TRUNG_CHAU_RULES } from "./placement/trung-chau";
import { TRUNG_CHAU_BRIGHTNESS, TRUNG_CHAU_TU_HOA as TU_HOA } from "./schools/trung-chau-policy";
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
  "Thiên Phủ":"Thổ","Thái Âm":"Thủy","Tham Lang":"Mộc","Cự Môn":"Thủy","Thiên Tướng":"Thủy","Thiên Lương":"Thổ","Thất Sát":"Kim","Phá Quân":"Thủy",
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
  "Kiếp Sát":"Hỏa","Tướng Tinh":"Mộc","Phàn An":"Thủy","Tuế Dịch":"Hỏa","Tức Thần":"Hỏa","Tai Sát":"Thủy","Thiên Sát":"Thổ","Chỉ Bối":"Kim","Hàm Trì":"Thủy","Nguyệt Sát":"Hỏa","Vong Thần":"Mộc",
  "Tràng Sinh":"Thủy","Mộc Dục":"Thủy","Quan Đới":"Kim","Lâm Quan":"Kim","Đế Vượng":"Kim","Suy":"Thủy","Bệnh":"Hỏa","Tử":"Hỏa","Mộ":"Thổ","Tuyệt":"Thổ","Thai":"Thổ","Dưỡng":"Mộc"
};

/** @public Required by the ChartEngine boundary — shared calendar ownership. */
export { solarToLunar };

export function stemBranchForLunarMonth(yearStem: string, lunarMonth: number): { stem: string; branch: string } {
  return sharedStemBranchForLunarMonth(yearStem, lunarMonth);
}

/** Vị trí Lộc Tồn theo Thiên Can — dùng cho Nguyệt Lộc Tồn/Kình/Đà (lưu nguyệt). */
/** @public */
export function locTonIndex(stem: string): number {
  return sharedLocTonIndex(stem);
}

export function tuHoaTargets(stem: string): Array<{ mutagen: string; starName: string }> {
  return getTuHoaTargets(TU_HOA, stem);
}

const MUTAGEN_PREFIX: Record<string, string> = {"natal-mutagen":"", "annual-mutagen":"Lưu ", "major-mutagen":"ĐV "};
function addMutagenStars(_palaces: Palace[], records: MutagenRecord[], source: string): void {
  const prefix = MUTAGEN_PREFIX[source] || "";
  records.forEach(record => {
    if(!record.palace) return;
    const layer = record.mutagen === "Kỵ" ? "harm" : "mutagen";
    const name = `${prefix}Hóa ${record.mutagen}`;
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
  // Tháng an sao bản mệnh; `month` vẫn là tháng lịch (hiển thị, lưu niên tự điều chỉnh).
  const natalMonth = natalLunarMonth("trung-chau", lunar);
  const day = lunar.day;

  const {menhIndex, thanIndex, hourIndex} = getSoulBody(natalMonth, birthHourBranch);
  const menhBranch = BRANCHES[menhIndex] ?? "";
  const cuc = getCuc(yearStem, menhBranch);
  const menhElement = getNapAmElement(yearStem, yearBranch);
  const cucMenhRelation = getElementRelation(menhElement, cuc.element);
  const starts = getZiweiStart(day, cuc.number);
  const yearPolarity = STEM_POLARITY[yearStem] ?? "";
  const direction = (yearPolarity === "Dương" && input.gender === "male") || (yearPolarity === "Âm" && input.gender === "female") ? "thuận" : "nghịch";
  const directionSign: 1 | -1 = direction === "thuận" ? 1 : -1;
  const nominalAge = Math.max(1, annualYear - lunar.year + 1);

  const smallLimitBranchRing = getSmallLimitBranchRing(
    yearBranch,
    input.gender
  );
  const palaces: Palace[] = BRANCHES.map((branch, index) => {
    const name = PALACES_BY_FORWARD_BRANCH[fix(index - menhIndex)] ?? "";
    return {
      index,
      branch,
      name,
      han: PALACE_HAN[name],
      stem: getPalaceStem(yearStem, index),
      smallLimitBranch: smallLimitBranchRing[index],
      isMenh: index === menhIndex,
      isThan: index === thanIndex,
      stars: []
    };
  });

  const voidMarkers = getVoidMarkers(yearStem, yearBranch);
  const placement: PlacementContext = {
    birthYear: { stem: yearStem, branch: yearBranch },
    viewedYear: annual,
    month: natalMonth,
    day,
    hourIndex,
    directionSign,
    menhIndex,
    thanIndex,
    ziweiIndex: starts.ziweiIndex,
    tianfuIndex: starts.tianfuIndex,
    voidMarkers,
  };
  placeStars(palaces, TRUNG_CHAU_MAIN_STARS, placement);

  const majorFortunePalace = assignMajorFortunes(palaces, menhIndex, cuc.number, directionSign, nominalAge);
  // Trung Châu: KHÔNG dùng tiểu hạn. Lưu mệnh năm = cung lưu Thái Tuế (chi năm xem).
  // Lưu nguyệt vẫn khởi từ cung Thái Tuế để 12 tháng hiện đầy đủ trên lá số.
  const annualBranchIndex = cycleBranchToIndex(annual.branch);

  // Lưu niên đại vận (zigzag trong đại vận) — cung vận của năm xem.
  const luuNienDaiVanIndex = getLNDVBase(
    majorFortunePalace,
    nominalAge,
    directionSign
  );
  if(luuNienDaiVanIndex != null) {
    const target = palaces[luuNienDaiVanIndex];
    if (target) target.isLuuNienDaiVan = true;
  }
  const annualHeadPalace =
    luuNienDaiVanIndex != null ? palaces[luuNienDaiVanIndex] ?? null : null;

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

  const annualFlow = assignAnnualFlow(
    palaces,
    annual.branch,
    month,
    day,
    lunar.leap,
    hourIndex,
    monthStartIndex,
    annual.stem
  );
  const taiTuePalace = annualFlow.taiTuePalace;
  taiTuePalace.isAnnualPalace = true;
  // Trùng bài: tên 12 cung theo đại hạn (lưu mệnh đại hạn = cung đại vận đang hành) và theo lưu niên.
  palaces.forEach(p => {
    p.majorPalaceName = majorFortunePalace ? (PALACES_BY_FORWARD_BRANCH[fix(p.index - majorFortunePalace.index)] ?? null) : null;
    p.annualPalaceName = PALACES_BY_FORWARD_BRANCH[fix(p.index - annualBranchIndex)];
  });

  placeStars(palaces, TRUNG_CHAU_RULES, placement);
  addChangSheng(palaces, cuc, directionSign);
  applyBrightness(palaces, TRUNG_CHAU_BRIGHTNESS);

  // Tứ Hóa: bản mệnh (can năm sinh), đại vận (can cung đại hạn), lưu niên (can năm xem)
  const natalMutagens = resolveMutagenRecords(TU_HOA, yearStem, palaces);
  const majorMutagens = majorFortunePalace ? resolveMutagenRecords(TU_HOA, majorFortunePalace.stem ?? "", palaces, "major-mutagen") : [];
  const annualMutagens = resolveMutagenRecords(TU_HOA, annual.stem, palaces, "annual");
  addMutagenStars(palaces, natalMutagens, "natal-mutagen");
  addMutagenStars(palaces, majorMutagens, "major-mutagen");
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
    palaces, majorFortunePalace, annualPalace:taiTuePalace,
    smallLimitPalace:null, smallLimitStartPalace:null, smallLimitDirection:"",
    annualHeadPalace,
    taiTuePalace, monthStartPalace:annualFlow.monthStartPalace,
    monthlyPalaces:annualFlow.months, annualMonthSeed:annualFlow.adjustedMonth,
    natalMutagens, majorMutagens, annualMutagens, annualStars, phiFlows, voidMarkers, starCount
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
