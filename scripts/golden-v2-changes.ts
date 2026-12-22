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

const APPROVED: ApprovedChange[] = [];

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
