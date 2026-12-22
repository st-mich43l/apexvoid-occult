/**
 * Golden test — chạy trong `npm test`/CI. So kết quả calculate() của 2 engine
 * TS hiện hành với snapshot đã đóng băng ở tests/golden/tuvi-*.json (sinh từ
 * engine JS gốc, xem scripts/gen-tuvi-golden.ts). Từ nay đổi engine mà lệch
 * lá số sẽ đỏ ngay ở đây, không phải chờ phát hiện thủ công.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { calculate as calculateNamPhai } from "./engine-nam-phai";
import { calculate as calculateTrungChau } from "./engine-trung-chau";
import type { BirthInput } from "@/types/chart";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// tests/golden/ nằm ở gốc repo, ngoài src/ -- đọc bằng fs thay vì `import ... from`
// để không phụ thuộc vào cách tsconfig.app.json xử lý file ngoài "include": ["src"].
const GOLDEN_DIR = path.resolve(__dirname, "../../../tests/golden");

interface GoldenCaseRecord {
  id: string;
  label: string;
  input: BirthInput;
  output: unknown;
}

interface GoldenFile {
  cases: GoldenCaseRecord[];
}

interface SupersededCase {
  id: string;
  reasons: string[];
  output: unknown;
}

const readGolden = <T>(file: string): T =>
  JSON.parse(readFileSync(path.join(GOLDEN_DIR, file), "utf-8")) as T;

const loadV2 = (school: "nam-phai" | "trung-chau") =>
  readGolden<{ cases: SupersededCase[] }>(`v2/tuvi-${school}.json`).cases;

/** v1 đóng băng; v2 chỉ chứa ca đã được duyệt thay thế, kèm lý do. */
function loadGolden(school: "nam-phai" | "trung-chau"): GoldenFile {
  const v2 = new Map(loadV2(school).map((c) => [c.id, c.output]));
  const v1 = readGolden<GoldenFile>(`tuvi-${school}.json`);
  return { cases: v1.cases.map((c) => (v2.has(c.id) ? { ...c, output: v2.get(c.id) } : c)) };
}

/**
 * Bản sao của decycle() trong scripts/gen-tuvi-golden.ts (xem H6: mỗi
 * palace.flowMonths[i].palace trỏ ngược lại chính palace đó -- tham chiếu vòng
 * có thật ở runtime). Snapshot đã được decycle khi sinh, nên output tính lại
 * ở đây cũng phải decycle giống hệt trước khi so sánh.
 */
function decycle(root: unknown): unknown {
  const seen = new Map<object, string>();
  function walk(value: unknown, pathStr: string): unknown {
    if (value === null || typeof value !== "object") return value;
    const obj = value as object;
    const existing = seen.get(obj);
    if (existing) return { $ref: existing };
    seen.set(obj, pathStr);
    if (Array.isArray(obj)) {
      return obj.map((item, i) => walk(item, `${pathStr}[${i}]`));
    }
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(obj as Record<string, unknown>)) {
      out[key] = walk((obj as Record<string, unknown>)[key], `${pathStr}.${key}`);
    }
    return out;
  }
  return walk(root, "$");
}

describe.each([
  { school: "nam-phai" as const, calculate: calculateNamPhai },
  { school: "trung-chau" as const, calculate: calculateTrungChau },
])("golden snapshot: $school", ({ school, calculate }) => {
  const golden = loadGolden(school);

  it("every v2 case supersedes a v1 case, differs from it and states why", () => {
    const v1 = new Map(readGolden<GoldenFile>(`tuvi-${school}.json`).cases.map((c) => [c.id, c.output]));
    for (const c of loadV2(school)) {
      expect(v1.has(c.id), c.id).toBe(true);
      expect(c.output, c.id).not.toEqual(v1.get(c.id));
      expect(c.reasons.length, c.id).toBeGreaterThan(0);
    }
  });

  it("has golden cases to check", () => {
    expect(golden.cases.length).toBeGreaterThan(0);
  });

  it("covers all 10 annual Heavenly Stems including Mậu and Nhâm", () => {
    const stems = new Set(
      golden.cases
        .map((c) => (c.output as { annualStem?: string } | null)?.annualStem)
        .filter((s): s is string => typeof s === "string" && s.length > 0),
    );
    const required = [
      "Giáp",
      "Ất",
      "Bính",
      "Đinh",
      "Mậu",
      "Kỷ",
      "Canh",
      "Tân",
      "Nhâm",
      "Quý",
    ];
    expect([...stems].sort()).toEqual([...required].sort());
    expect(stems.has("Mậu")).toBe(true);
    expect(stems.has("Nhâm")).toBe(true);
  });

  it.each(golden.cases)("case $id ($label) matches golden snapshot", (goldenCase) => {
    const actual = decycle(calculate(goldenCase.input));
    expect(actual).toEqual(goldenCase.output);
  });
});
