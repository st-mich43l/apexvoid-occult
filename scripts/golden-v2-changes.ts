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

const APPROVED: ApprovedChange[] = [
  {
    // Nguồn: Hồ Ngọc Đức, "Thuật toán tính âm lịch" + scripts/core-reference/lunar-months.json.
    reason: "Sửa dấu số hạng 0,0161 và 0,0004 trong công thức Sóc: ngày âm của ca này trước đây sai.",
    schools: ["nam-phai", "trung-chau"],
    applies: (before, after) => lunarOf(before) !== lunarOf(after),
    strip: () => null, // ngày âm đổi thì cả lá số an lại
  },
  {
    // Nguồn: Tử Vi Đẩu Số Tân Biên, mục 8.4, tr. 9–10.
    reason: "Vòng Bác Sĩ Nam Phái đi nghịch với Âm Nam, Dương Nữ.",
    schools: ["nam-phai"],
    applies: (_before, after) => (after as { directionSign: number }).directionSign === -1,
    strip: maskBacSiRing,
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
