import readingsJson from "./main-star-readings.nam-phai.v0.14.json";

export const V14_ENGINE_VERSION = "0.14.0" as const;
export const V14_CANDIDATE_ID = "CANDIDATE-AAV14-MAIN-STAR-READINGS" as const;

/**
 * Điểm cho mỗi câu luận: dùng lại bậc 2 điểm mà V0.8 dành cho Vũ Khúc, Thái Âm.
 * ENGINEERING_POLICY, không phải số của sách. "Lẫn lộn" không nghiêng về bên nào.
 */
const READING_POINTS = { good: 2, mixed: 0, bad: -2 } as const;

const POINTS = new Map(
  readingsJson.readings.flatMap((reading) =>
    reading.branches.map((branch) => [
      `${reading.palace}|${branch}|${[...reading.stars].sort().join("+")}`,
      READING_POINTS[reading.verdict as keyof typeof READING_POINTS],
    ] as const),
  ),
);

/** `null` khi sách không có câu luận, hoặc hai lượt đọc không trùng nhau. */
export function mainStarReadingPoints(palace: string, branch: string, stars: readonly string[]): number | null {
  return POINTS.get(`${palace}|${branch}|${[...stars].sort().join("+")}`) ?? null;
}

export { readingsJson as MAIN_STAR_READINGS_V14 };
