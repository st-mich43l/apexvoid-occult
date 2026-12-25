import type { BirthInput, ChartData } from "@/types/chart";
import { ANNUAL_AXIS_DOMAINS, type AnnualAxisDomain } from "../../../contracts/annual-axes";
import type { ZiweiSchool } from "../../../facts";
import type { V15Layer } from "../../../knowledge/annual-axes/v0.15";
import { readLayers } from "./analyze";

const HOURS = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const LAYERS: readonly V15Layer[] = ["natal", "decade", "year"];

/** Lá số ngẫu nhiên có hạt giống cố định, không phải người thật. */
export function randomBirths(count: number, start: number): BirthInput[] {
  let seed = start;
  const pick = (n: number) => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return Math.floor((seed / 0x80000000) * n);
  };
  return Array.from({ length: count }, () => ({
    solarDate: `${1 + pick(28)}/${1 + pick(12)}/${1950 + pick(50)}`,
    birthHour: HOURS[pick(12)]!,
    gender: pick(2) === 0 ? ("male" as const) : ("female" as const),
    timezone: "7",
    annualYear: String(2020 + pick(12)),
    flowBase: "luu-nien" as const,
  }));
}

export type LayerReferenceTable = Record<AnnualAxisDomain, Record<V15Layer, { mean: number; sd: number }>>;

/** Trung bình và độ lệch chuẩn của từng lớp trên `charts`. */
export function measureReference(charts: readonly ChartData[], school: ZiweiSchool): LayerReferenceTable {
  const round = (x: number) => Math.round(x * 1000) / 1000;
  const table = {} as LayerReferenceTable;
  for (const domain of ANNUAL_AXIS_DOMAINS) {
    const reads = charts.flatMap((chart) => {
      const read = readLayers(chart, school, domain);
      return read.ok ? [read.layers] : [];
    });
    table[domain] = Object.fromEntries(
      LAYERS.map((layer) => {
        const values = reads.map((layers) => layers[layer].value);
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((a, x) => a + (x - mean) ** 2, 0) / values.length;
        return [layer, { mean: round(mean), sd: round(Math.sqrt(variance)) }];
      }),
    ) as LayerReferenceTable[AnnualAxisDomain];
  }
  return table;
}
