import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  HISTORY_TEXT_MAX_LENGTH,
  historyForRequest,
  QUESTION_MAX_LENGTH,
} from "@/api/request-limits";

describe("giới hạn yêu cầu luận giải", () => {
  it("rút gọn câu trả lời quá dài, giữ phần mở và phần kết", () => {
    const text = historyForRequest([
      { role: "model", text: `MỞ${"x".repeat(20_000)}KẾT` },
    ])
      .map((turn) => turn.text)
      .join("");
    expect(text.length).toBeLessThanOrEqual(HISTORY_TEXT_MAX_LENGTH);
    expect(text.startsWith("MỞ")).toBe(true);
    expect(text.endsWith("KẾT")).toBe(true);
  });

  it("giữ nguyên câu ngắn và chỉ gửi sáu lượt gần nhất", () => {
    const turns = Array.from({ length: 9 }, (_, i) => ({
      role: "user" as const,
      text: `câu ${i}`,
    }));
    expect(historyForRequest(turns)).toEqual(turns.slice(-6));
  });

  it("khớp với giới hạn khai báo ở backend", () => {
    const schemas = readFileSync("backend/app/schemas.py", "utf8");
    expect(schemas).toContain(`text: str = Field(max_length=${HISTORY_TEXT_MAX_LENGTH})`);
    expect(schemas).toContain(
      `question: str = Field(min_length=1, max_length=${QUESTION_MAX_LENGTH})`,
    );
  });
});
