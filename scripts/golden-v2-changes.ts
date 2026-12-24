/**
 * Các thay đổi đã được duyệt cho golden v2 (AGENTS.md mục 3).
 * Không có mục nào khớp = thay đổi chưa duyệt = script dừng.
 */
type School = "nam-phai" | "trung-chau";

interface ApprovedChange {
  reason: string;
  schools: School[];
  /** Ca này có thuộc phạm vi thay đổi không, xét từ hai output. */
  applies(before: unknown, after: unknown): boolean;
  /** Bỏ phần được phép khác; hai output còn lại phải giống hệt. */
  strip(output: unknown): unknown;
}

const lunarOf = (output: unknown) => JSON.stringify((output as { lunar?: unknown }).lunar);

const BAC_SI_RING = new Set([
  "Bác Sĩ", "Lực Sĩ", "Thanh Long", "Tiểu Hao", "Tướng Quân", "Tấu Thư",
  "Phi Liêm", "Hỷ Thần", "Bệnh Phù", "Đại Hao", "Phục Binh", "Quan Phủ",
]);

/** Che tên 12 sao vòng Bác Sĩ; mỗi cung luôn có đúng một sao nên mọi thứ khác phải y nguyên. */
function maskBacSiRing(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(maskBacSiRing);
  if (value === null || typeof value !== "object") return value;
  const entries = Object.entries(value as Record<string, unknown>);
  return Object.fromEntries(
    entries.map(([key, v]) => [key, key === "name" && BAC_SI_RING.has(v as string) ? "*" : maskBacSiRing(v)]),
  );
}

/**
 * Bỏ các sao được phép đổi cung. Dời sao làm lệch chỉ số trong đường dẫn $ref tới sao khác,
 * nên $ref tới một sao được thay bằng cung chứa nó và tên sao.
 */
const withoutStars = (names: string[]) => (output: unknown): unknown => {
  const starRef = /^(.*\.stars)\[(\d+)\]$/;
  const lookup = (path: string): unknown =>
    [...path.matchAll(/\.([A-Za-z]+)|\[(\d+)\]/g)].reduce<unknown>(
      (node, [, key, index]) => (node as Record<string, unknown>)[key ?? index!],
      output,
    );
  const visit = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      return value.filter((item) => !names.includes((item as { name?: string } | null)?.name ?? "")).map(visit);
    }
    if (value === null || typeof value !== "object") return value;
    const ref = (value as { $ref?: string }).$ref;
    const match = ref ? starRef.exec(ref) : null;
    if (match) return { $ref: match[1], star: (lookup(ref!) as { name: string }).name };
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, visit(v)]));
  };
  return visit(output);
};

/** Có sao nào trong danh sách đổi cung không. */
const starsMoved = (names: string[]) => (before: unknown, after: unknown): boolean => {
  const placed = (output: unknown) =>
    JSON.stringify(
      (output as { palaces: Array<{ stars: Array<{ name: string }> }> }).palaces.map((palace) =>
        names.filter((name) => palace.stars.some((star) => star.name === name)),
      ),
    );
  return placed(before) !== placed(after);
};

/** Độ sáng (miếu hãm) của từng sao, hoặc bỏ hẳn trường này. */
const brightnessOf = (output: unknown) =>
  JSON.stringify(
    (output as { palaces: Array<{ stars: Array<{ name: string; brightness?: string }> }> }).palaces.flatMap((palace) =>
      palace.stars.filter((star) => star.brightness).map((star) => [star.name, star.brightness]),
    ).sort(),
  );
function withoutBrightness(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutBrightness);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).filter(([key]) => key !== "brightness").map(([key, v]) => [key, withoutBrightness(v)]),
  );
}

const NAM_PHAI_STARS = ["Hỏa Tinh", "Linh Tinh", "Giải Thần"];
const TRUNG_CHAU_STARS = ["Thiên Quý", "Thiên Sứ", "Thiên Thương"];

/** Dữ kiện lịch không được đổi khi chỉ đổi tháng an sao. */
const CALENDAR_FACTS = [
  "solar", "lunar", "timeZone", "birthHourBranch", "yearStem", "yearBranch", "birthMonthStem", "birthMonthBranch",
  "birthDayStem", "birthDayBranch", "birthHourStem", "annualYear", "annualStem", "annualBranch", "nominalAge",
  "month", "day", "direction", "directionSign", "yearPolarity", "annualMonthSeed",
];

const APPROVED: ApprovedChange[] = [
  {
    // Nguồn: Hồ Ngọc Đức, "Thuật toán tính âm lịch" + scripts/core-reference/lunar-months.json.
    reason: "Sửa dấu số hạng 0,0161 và 0,0004 trong công thức Sóc: ngày âm của ca này trước đây sai.",
    schools: ["nam-phai", "trung-chau"],
    applies: (before, after) => lunarOf(before) !== lunarOf(after),
    strip: () => null, // ngày âm đổi thì cả lá số an lại
  },
  {
    // Nguồn: Tử Vi Đẩu Số Tân Biên, mục 8.6.3 (tr. 10–11) và 8.18 (tr. 13).
    reason: "Nam Phái: Hỏa, Linh đổi chiều với Âm Nam, Dương Nữ; Giải Thần đồng cung Phượng Các.",
    schools: ["nam-phai"],
    applies: starsMoved(NAM_PHAI_STARS),
    strip: withoutStars(NAM_PHAI_STARS),
  },
  {
    // Nguồn: Vương Đình Chi, Trung Châu phái sơ cấp giảng nghĩa, An tinh khẩu quyết, mục 33 và 35.
    reason: "Trung Châu: Thiên Quý đếm thuận; Thiên Sứ, Thiên Thương hoán vị với Âm Nam, Dương Nữ.",
    schools: ["trung-chau"],
    applies: starsMoved(TRUNG_CHAU_STARS),
    strip: withoutStars(TRUNG_CHAU_STARS),
  },
  {
    // Nguồn: Vương Đình Chi, Trung Châu phái sơ cấp giảng nghĩa, "Nhuận nguyệt thôi toán pháp".
    reason: "Trung Châu: sinh sau ngày 15 tháng nhuận thì an sao bản mệnh theo tháng sau.",
    schools: ["trung-chau"],
    applies: (_before, after) => {
      const { leap, day } = (after as { lunar: { leap: number; day: number } }).lunar;
      return leap === 1 && day > 15;
    },
    strip: (output) =>
      output && Object.fromEntries(CALENDAR_FACTS.map((key) => [key, (output as Record<string, unknown>)[key]])),
  },
  {
    // Nguồn: Tử Vi Đẩu Số Tân Biên, mục 8.4, tr. 9–10.
    reason: "Vòng Bác Sĩ Nam Phái đi nghịch với Âm Nam, Dương Nữ.",
    schools: ["nam-phai"],
    applies: (_before, after) => (after as { directionSign: number }).directionSign === -1,
    strip: maskBacSiRing,
  },
  {
    // Nguồn: Tử Vi Đẩu Số Tân Biên, mục 3.1–3.14, 3.16, 3.17 (tr. 33–39).
    reason: "Nam Phái: bảng miếu hãm theo Tân Biên; chỉ đổi độ sáng, không đổi cung.",
    schools: ["nam-phai"],
    applies: (before, after) => brightnessOf(before) !== brightnessOf(after),
    strip: withoutBrightness,
  },
  {
    // Nguồn: Vương Đình Chi, Trung Châu phái thâm tạo giảng nghĩa, chương Tinh diệu miếu hãm.
    reason: "Trung Châu: bảng miếu hãm theo thâm tạo giảng nghĩa; chỉ đổi độ sáng, không đổi cung.",
    schools: ["trung-chau"],
    applies: (before, after) => brightnessOf(before) !== brightnessOf(after),
    strip: withoutBrightness,
  },
];

export function reasonsForChange(school: School, id: string, before: unknown, after: unknown): string[] {
  const reasons: string[] = [];
  let left = before;
  let right = after;
  for (const change of APPROVED) {
    if (!change.schools.includes(school) || !change.applies(before, after)) continue;
    reasons.push(change.reason);
    left = change.strip(left);
    right = change.strip(right);
  }
  if (reasons.length === 0 || JSON.stringify(left) !== JSON.stringify(right)) {
    throw new Error(`[${school}] ca "${id}" khác v1 ngoài phạm vi đã duyệt. DỪNG, báo cáo.`);
  }
  return reasons;
}
