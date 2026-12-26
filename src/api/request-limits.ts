import type { ApiHistoryTurn } from "@/api/contracts";

/** Giới hạn của backend (backend/app/schemas.py); vượt quá là bị từ chối 422. */
export const QUESTION_MAX_LENGTH = 1000;
export const HISTORY_TEXT_MAX_LENGTH = 8000;
const HISTORY_TURNS = 6;
const GAP = "\n…\n";

/** Câu trả lời quá dài giữ phần mở và phần kết để câu hỏi tiếp theo vẫn gửi được. */
function shorten(text: string): string {
  if (text.length <= HISTORY_TEXT_MAX_LENGTH) return text;
  const half = Math.floor((HISTORY_TEXT_MAX_LENGTH - GAP.length) / 2);
  return text.slice(0, half) + GAP + text.slice(-half);
}

export function historyForRequest(
  history: readonly ApiHistoryTurn[],
): ApiHistoryTurn[] {
  return history
    .slice(-HISTORY_TURNS)
    .map((turn) => ({ ...turn, text: shorten(turn.text) }));
}
