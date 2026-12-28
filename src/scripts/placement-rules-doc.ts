/** Sinh docs/architecture/placement-rules.md từ bảng luật an sao: npm run docs:placement-rules */
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { NAM_PHAI_MAIN_STARS, NAM_PHAI_RULES } from "@/lib/ziwei/placement/nam-phai";
import { TRUNG_CHAU_MAIN_STARS, TRUNG_CHAU_RULES } from "@/lib/ziwei/placement/trung-chau";
import type { Place, PlacementRule } from "@/lib/ziwei/placement/types";

export const DOC_PATH = "docs/architecture/placement-rules.md";

const COUNTER = { month: "tháng sinh", day: "ngày sinh", hour: "giờ sinh", yearBranch: "chi năm" } as const;
const DIRECTION = { "1": "thuận", "-1": "nghịch", theo: "thuận (Dương Nam Âm Nữ) hoặc nghịch", nguoc: "nghịch (Dương Nam Âm Nữ) hoặc thuận" } as const;
const STATUS = { khop: "Khớp", "mot-phan": "Khớp một phần", khac: "**Khác nguồn**", "chua-co": "Chưa có nguồn" } as const;
const BOOK = { "tan-bien": "Tân Biên §", "vuong-dinh-chi": "Vương Đình Chi, mục " } as const;

const table = (rows: Readonly<Record<string, string>>) =>
  Object.entries(rows).map(([key, branch]) => `${key} ${branch}`).join(", ");

function describe(place: Place): string {
  const { from } = place;
  let start: string;
  if (typeof from === "string") start = `Từ ${from}`;
  else if ("byStem" in from) start = `Theo can: ${table(from.byStem)}`;
  else if ("byYearBranch" in from) start = `Theo chi năm: ${table(from.byYearBranch)}`;
  else if ("byMonth" in from) start = `Theo tháng 1 đến 12: ${from.byMonth.join(", ")}`;
  else if ("anchor" in from) start = place.shift ? `Từ ${from.anchor}` : "Theo cục và ngày sinh";
  else start = `Từ cung ${from.palace}${from.reversed ? ` (Âm Nam Dương Nữ: ${from.reversed})` : ""}`;
  const counts = Object.entries(place.count ?? {}).map(
    ([counter, direction]) => `đếm ${DIRECTION[String(direction) as keyof typeof DIRECTION]} theo ${COUNTER[counter as keyof typeof COUNTER]}`,
  );
  const shift = place.shift ? [`rồi ${place.shift > 0 ? "tiến" : "lùi"} ${Math.abs(place.shift)} cung`] : [];
  return [start, ...counts, ...shift].join("; ");
}

function row(rule: PlacementRule): string {
  const prefix = rule.annual ? "Lưu " : "";
  let name: string;
  let how: string;
  if ("void" in rule) {
    name = rule.void;
    how = "Hai cung liền nhau theo can chi năm sinh";
  } else if ("ring" in rule) {
    const names = rule.only ? rule.only.map((i) => rule.names[i]) : rule.names;
    name = `Vòng ${prefix}${rule.ring}: ${names.join(", ")}`;
    how = `${describe(rule.place)}; các sao tiếp theo đi ${DIRECTION[String(rule.step) as keyof typeof DIRECTION]}`;
  } else {
    name = prefix + rule.star;
    how = describe(rule.place);
  }
  const { ref, section, status, note } = rule.source;
  return `| ${name} | ${how} | ${ref ? BOOK[ref] + section : ""} | ${STATUS[status]}${note ? `. ${note}` : ""} |`;
}

function school(title: string, rules: readonly PlacementRule[]): string {
  const total = (status: keyof typeof STATUS) => rules.filter((r) => r.source.status === status).length;
  return [
    `## ${title}`,
    "",
    `${rules.length} luật: ${total("khop")} khớp, ${total("mot-phan")} khớp một phần, ${total("khac")} khác nguồn, ${total("chua-co")} chưa có nguồn.`,
    "",
    "| Sao | Cách an | Nguồn | Kết quả đối chiếu |",
    "|---|---|---|---|",
    ...rules.map(row),
  ].join("\n");
}

export function renderPlacementRules(): string {
  return [
    "# Luật an sao",
    "",
    "Tệp này được sinh tự động, đừng sửa tay. Sửa luật ở `src/lib/ziwei/placement/`, rồi chạy `npm run docs:placement-rules`.",
    "",
    "Nguồn đối chiếu:",
    "",
    "- Nam Phái: Vân Đằng Thái Thứ Lang, *Tử Vi Đẩu Số Tân Biên*, phần an sao ([bản chép điện tử](https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf)). Bản chép có chỗ lỗi, nên các ô \"khác nguồn\" cần so lại với sách in.",
    "- Trung Châu: Vương Đình Chi, *Trung Châu phái Tử Vi Đẩu Số sơ cấp giảng nghĩa*, An tinh khẩu quyết (bản chép trên pixnet, nhiều bảng là ảnh).",
    "",
    school("Nam Phái", [...NAM_PHAI_MAIN_STARS, ...NAM_PHAI_RULES]),
    "",
    school("Trung Châu", [...TRUNG_CHAU_MAIN_STARS, ...TRUNG_CHAU_RULES]),
    "",
  ].join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(DOC_PATH, renderPlacementRules());
}
