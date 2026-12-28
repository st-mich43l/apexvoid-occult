/**
 * Shared school-neutral Zi Wei chart geometry.
 * No school conditionals; no Tứ Hóa / Khôi-Việt / Hỏa-Linh policy.
 */
import type { ChartVoidMarker, ZiweiStart, ChartStar } from "@/types/chart";
import {
  BRANCHES,
  CHANG_SHENG_CYCLE,
  CHANG_SHENG_START,
  CYCLE_BRANCHES,
  CUC,
  ELEMENT_CONTROLS,
  ELEMENT_GENERATES,
  HOUR_BRANCHES,
  NAP_AM_ELEMENTS,
  STEMS,
  TRIET_BY_STEM,
  fix,
  getPalaceStem,
  type ZiweiWorkingPalace,
} from "./shared-primitives";

export function getNapAmElement(stem: string, branch: string): string {
  for(let i = 0; i < 60; i++){
    if(STEMS[i % 10] === stem && CYCLE_BRANCHES[i % 12] === branch){
      return NAP_AM_ELEMENTS[Math.floor(i / 2)] ?? "Thổ";
    }
  }
  return "Thổ";
}

export function getElementRelation(menhElement: string, cucElement: string): { label: string; detail: string } {
  if(menhElement === cucElement){
    return {label:"Mệnh Cục bình hòa", detail:`Mệnh ${menhElement} đồng hành Cục ${cucElement}`};
  }
  if(ELEMENT_GENERATES[menhElement] === cucElement){
    return {label:"Mệnh sinh Cục", detail:`Mệnh ${menhElement} sinh Cục ${cucElement}`};
  }
  if(ELEMENT_GENERATES[cucElement] === menhElement){
    return {label:"Cục sinh Mệnh", detail:`Cục ${cucElement} sinh Mệnh ${menhElement}`};
  }
  if(ELEMENT_CONTROLS[menhElement] === cucElement){
    return {label:"Mệnh khắc Cục", detail:`Mệnh ${menhElement} khắc Cục ${cucElement}`};
  }
  return {label:"Cục khắc Mệnh", detail:`Cục ${cucElement} khắc Mệnh ${menhElement}`};
}

export function getCuc(yearStem: string, menhBranch: string): { number: number; name: string; element: string; stem: string } {
  const menhIndex = BRANCHES.indexOf(menhBranch);
  const palaceStem = getPalaceStem(yearStem, menhIndex);
  const element = getNapAmElement(palaceStem, menhBranch);
  const base = CUC[element] ?? { number: 2, name: "Thủy Nhị Cục" };
  return {...base, element, stem: palaceStem};
}

export function getSoulBody(month: number, hourBranch: string): { menhIndex: number; thanIndex: number; hourIndex: number } {
  const monthIndex = month - 1;
  const hourIndex = HOUR_BRANCHES.indexOf(hourBranch);
  return {
    menhIndex: fix(monthIndex - hourIndex),
    thanIndex: fix(monthIndex + hourIndex),
    hourIndex
  };
}

export function getZiweiStart(day: number, cucNumber: number): ZiweiStart {
  let borrowed = 0;
  while((day + borrowed) % cucNumber !== 0) borrowed++;
  const quotient = (day + borrowed) / cucNumber;
  let ziweiIndex = fix((quotient % 12) - 1);
  ziweiIndex = fix(ziweiIndex + (borrowed % 2 === 0 ? borrowed : -borrowed));
  // Thiên Phủ index = (12 - ziweiIndex) mod 12 — current released Calculation Core geometry.
  return {ziweiIndex, tianfuIndex: fix(12 - ziweiIndex), borrowed, quotient};
}

function getTuanBranches(yearStem: string, yearBranch: string): [string, string] {
  let cycleIndex = 0;
  for(let i = 0; i < 60; i++){
    if(STEMS[i % 10] === yearStem && CYCLE_BRANCHES[i % 12] === yearBranch){
      cycleIndex = i;
      break;
    }
  }
  const start = Math.floor(cycleIndex / 10) * 10;
  return [CYCLE_BRANCHES[(start + 10) % 12] ?? "", CYCLE_BRANCHES[(start + 11) % 12] ?? ""];
}

export function getVoidMarkers(yearStem: string, yearBranch: string): ChartVoidMarker[] {
  return [
    {type:"Tuần", branches:getTuanBranches(yearStem, yearBranch)},
    {type:"Triệt", branches:TRIET_BY_STEM[yearStem] ?? ["", ""]}
  ];
}

export function addChangSheng(palaces: ZiweiWorkingPalace[], cuc: { element: string }, directionSign: number): void {
  const start = BRANCHES.indexOf(CHANG_SHENG_START[cuc.element] ?? "");
  palaces.forEach(palace => {
    palace.changSheng = CHANG_SHENG_CYCLE[fix((palace.index - start) * directionSign)] ?? "";
  });
}

export function assignMajorFortunes(palaces: ZiweiWorkingPalace[], menhIndex: number, cucNumber: number, directionSign: number, age: number): ZiweiWorkingPalace | null {
  let activePalace: ZiweiWorkingPalace | null = null;
  palaces.forEach(palace => {
    const order = fix((palace.index - menhIndex) * directionSign);
    const start = cucNumber + order * 10;
    const end = start + 9;
    palace.majorFortune = {
      order,
      start,
      end,
      active: age >= start && age <= end
    };
    if(palace.majorFortune.active) activePalace = palace;
  });
  return activePalace;
}

export function findStar(palaces: ZiweiWorkingPalace[], starName: string): { palace: ZiweiWorkingPalace; star: ChartStar } | null {
  for(const palace of palaces){
    const star = palace.stars.find(item => item.name === starName);
    if(star) return {palace, star};
  }
  return null;
}

