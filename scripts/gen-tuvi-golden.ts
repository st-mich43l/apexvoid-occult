/**
 * Sinh / kiểm tra golden snapshot cho 2 engine Tử Vi (nam-phai, trung-chau).
 *
 * Sử dụng:
 *   npx tsx --tsconfig tsconfig.app.json scripts/gen-tuvi-golden.ts            # ghi tests/golden/v2/tuvi-*.json
 *   npx tsx --tsconfig tsconfig.app.json scripts/gen-tuvi-golden.ts --verify    # so kết quả hiện tại với snapshot đã lưu, KHÔNG ghi đè
 *
 * tests/golden/tuvi-*.json (v1) đóng băng, script này không bao giờ ghi vào đó.
 * v2 chỉ chứa ca khác v1. Mọi trường khác v1 phải thuộc phạm vi một thay đổi đã
 * được duyệt trong golden-v2-changes.ts, nếu không script dừng và không ghi gì.
 *
 * Từ Commit 2 (cắt dây DOM), 2 engine đã export `calculate(input)` bình thường —
 * không còn cần dựng jsdom/window.TuViEngines nữa, chỉ import thẳng và gọi.
 * Bộ ca (golden-cases.ts) và 2 file snapshot JSON không đổi qua các commit.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GOLDEN_CASES, type GoldenBirthInput } from "./golden-cases";
import { reasonsForChange } from "./golden-v2-changes";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const GOLDEN_DIR = path.join(ROOT, "tests/golden");

const SCHOOLS = ["nam-phai", "trung-chau"] as const;
type School = (typeof SCHOOLS)[number];

const ENGINE_PATHS: Record<School, string> = {
  "nam-phai": path.join(ROOT, "src/lib/ziwei/engine-nam-phai.ts"),
  "trung-chau": path.join(ROOT, "src/lib/ziwei/engine-trung-chau.ts"),
};

interface EngineModule {
  calculate(input: GoldenBirthInput): unknown;
}

async function loadEngines(): Promise<Record<School, EngineModule>> {
  const [namPhai, trungChau] = await Promise.all([
    import(ENGINE_PATHS["nam-phai"]),
    import(ENGINE_PATHS["trung-chau"]),
  ]);
  return {
    "nam-phai": namPhai as unknown as EngineModule,
    "trung-chau": trungChau as unknown as EngineModule,
  };
}

/**
 * Chuyển 1 object graph có thể chứa tham chiếu vòng (xem H6: monthlyPalaces[i]
 * và palace.flowMonths[j] trỏ vào chính nhau) thành dạng an toàn cho JSON:
 * lần gặp đầu tiên của 1 object được khai triển đầy đủ, lần gặp lại sau đó
 * được thay bằng { "$ref": "<đường dẫn lần đầu>" } — không mất dữ liệu nào,
 * chỉ khử trùng lặp tham chiếu (kiểu Crockford JSON.decycle).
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

interface GoldenFile {
  cases: Array<{ id: string; label: string; input: GoldenBirthInput; output: unknown }>;
}

interface GoldenV2File {
  cases: Array<{ id: string; reasons: string[]; output: unknown }>;
}

const v2FilePath = (school: School) => path.join(GOLDEN_DIR, "v2", `tuvi-${school}.json`);

function readV1(school: School): GoldenFile {
  return JSON.parse(readFileSync(path.join(GOLDEN_DIR, `tuvi-${school}.json`), "utf-8")) as GoldenFile;
}

/** v1 với các ca đã được v2 thay thế. */
function readCurrent(school: School): GoldenFile {
  const v2 = JSON.parse(readFileSync(v2FilePath(school), "utf-8")) as GoldenV2File;
  const superseded = new Map(v2.cases.map((c) => [c.id, c.output]));
  return {
    cases: readV1(school).cases.map((c) => (superseded.has(c.id) ? { ...c, output: superseded.get(c.id) } : c)),
  };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** So sánh sâu 2 giá trị đã decycle, trả về đường dẫn khác biệt đầu tiên (nếu có). */
function firstDiff(a: unknown, b: unknown, pathStr = "$"): string | null {
  if (a === b) return null;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return `${pathStr} (length ${a.length} != ${b.length})`;
    for (let i = 0; i < a.length; i++) {
      const d = firstDiff(a[i], b[i], `${pathStr}[${i}]`);
      if (d) return d;
    }
    return null;
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const key of keys) {
      const d = firstDiff(a[key], b[key], `${pathStr}.${key}`);
      if (d) return d;
    }
    return null;
  }
  return `${pathStr} (${JSON.stringify(a)} != ${JSON.stringify(b)})`;
}

function printCoverage(school: School, records: Array<{ input: GoldenBirthInput; output: unknown }>) {
  const yearBranches = new Set<string>();
  const hourBranches = new Set<string>();
  const annualStems = new Set<string>();
  let leapCount = 0;
  let minDay = Infinity;
  let maxDay = -Infinity;

  for (const r of records) {
    const out = r.output as Record<string, unknown> | null;
    hourBranches.add(r.input.birthHour);
    if (isPlainObject(out)) {
      if (typeof out.yearBranch === "string") yearBranches.add(out.yearBranch);
      if (typeof out.annualStem === "string") annualStems.add(out.annualStem);
      const lunar = out.lunar as Record<string, unknown> | undefined;
      if (isPlainObject(lunar)) {
        if (lunar.leap) leapCount++;
        if (typeof lunar.day === "number") {
          minDay = Math.min(minDay, lunar.day);
          maxDay = Math.max(maxDay, lunar.day);
        }
      }
    }
  }

  console.log(
    `  [${school}] records=${records.length} yearBranches=${yearBranches.size}/12 ` +
      `hourBranches=${hourBranches.size}/12 annualStems=${annualStems.size}/10 ` +
      `leapCases=${leapCount} lunarDayRange=${minDay}-${maxDay}`
  );
  if (annualStems.size < 10) {
    console.warn(
      `  ⚠ [${school}] annualStem coverage incomplete: ${[...annualStems].sort().join(",") || "(none)"}`,
    );
  }
}

async function main() {
  const verify = process.argv.includes("--verify");
  const harness = await loadEngines();

  mkdirSync(path.join(GOLDEN_DIR, "v2"), { recursive: true });

  let anyMismatch = false;

  for (const school of SCHOOLS) {
    const engine = harness[school];
    const records = GOLDEN_CASES.map((c) => ({
      id: c.id,
      label: c.label,
      input: c.input,
      output: decycle(engine.calculate(c.input)),
    }));

    if (verify) {
      const existing = readCurrent(school);
      const byId = new Map(existing.cases.map((c) => [c.id, c]));

      let mismatches = 0;
      for (const rec of records) {
        const expected = byId.get(rec.id);
        if (!expected) {
          console.error(`  ✗ [${school}] ca "${rec.id}" không có trong snapshot đã lưu`);
          mismatches++;
          continue;
        }
        const diff = firstDiff(rec.output, expected.output);
        if (diff) {
          console.error(`  ✗ [${school}] ca "${rec.id}" (${rec.label}) lệch tại ${diff}`);
          mismatches++;
        }
      }
      if (mismatches > 0) {
        anyMismatch = true;
        console.error(`  => [${school}] ${mismatches}/${records.length} ca KHÔNG khớp snapshot`);
      } else {
        console.log(`  => [${school}] ${records.length}/${records.length} ca khớp 100% snapshot`);
      }
      printCoverage(school, records);
    } else {
      const v1 = new Map(readV1(school).cases.map((c) => [c.id, c.output]));
      const file: GoldenV2File = { cases: [] };
      for (const rec of records) {
        if (!v1.has(rec.id)) throw new Error(`[${school}] ca "${rec.id}" không có trong v1`);
        if (!firstDiff(rec.output, v1.get(rec.id))) continue;
        file.cases.push({
          id: rec.id,
          reasons: reasonsForChange(school, rec.id, v1.get(rec.id), rec.output),
          output: rec.output,
        });
      }
      writeFileSync(v2FilePath(school), JSON.stringify(file, null, 2) + "\n", "utf-8");
      console.log(`  [${school}] đã ghi ${file.cases.length} ca thay thế vào ${v2FilePath(school)}`);
      printCoverage(school, records);
    }
  }

  if (verify && anyMismatch) {
    console.error("\n❌ VERIFY THẤT BẠI — có ca lệch snapshot. DỪNG, báo cáo, không tự sửa snapshot.");
    process.exit(1);
  }
  if (verify) {
    console.log("\n✅ VERIFY THÀNH CÔNG — khớp 100% snapshot ở mọi ca.");
  } else {
    console.log("\n✅ Đã ghi golden v2. Cần thầy duyệt diff trước khi merge.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
