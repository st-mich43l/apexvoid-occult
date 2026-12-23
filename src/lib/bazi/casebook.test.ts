import { expect, test } from "vitest";
import type { BaziFullChart } from "./bazi-engine";
import { DEFAULT_CONVENTIONS } from "./conventions";
import { type Element } from "./elements";
import { getHiddenStems } from "./hidden-stems";
import { getMonthClimate } from "./month-climate";
import { analyzeYongShen } from "./yong-shen";
import { BRANCHES, STEMS } from "../calendar/sexagenary";

/**
 * Lá số mẫu trong *Trích Thiên Tủy Xiển Vi* (滴天髓闡微, Nhậm Thiết Tiều):
 * [năm, tháng, ngày, giờ], vượng/nhược theo lời bình (trống nếu sách không nói), Dụng Thần theo lời bình.
 * Đọc từ https://daizhige.org (易藏/术数) và https://daxuanprint.github.io/text/xxws/1983.html.
 * Nhãn được trích bằng công cụ tự động, CHƯA có thầy soát lại với sách in.
 * Đây là phép đo hồi quy, không phải bằng chứng độc lập: thiết kế đã được chọn khi nhìn thấy tập này.
 */
const CASES: [string, "vượng" | "nhược" | "", string][] = [
  ["Tân Mão, Đinh Dậu, Canh Ngọ, Bính Tý", "nhược", ""],
  ["Tân Mùi, Tân Mão, Ất Mùi, Đinh Hợi", "", "Hỏa"],
  ["Canh Thân, Canh Thìn, Mậu Thìn, Mậu Ngọ", "", "Hỏa"],
  ["Tân Dậu, Tân Sửu, Kỷ Dậu, Bính Dần", "nhược", "Hỏa"],
  ["Nhâm Thìn, Nhâm Dần, Giáp Dần, Canh Ngọ", "vượng", "Hỏa"],
  ["Quý Dậu, Giáp Tý, Quý Hợi, Tân Dậu", "vượng", "Kim Thủy"],
  ["Đinh Hợi, Canh Tuất, Giáp Thìn, Nhâm Thân", "", "Hỏa"],
  ["Tân Mùi, Tân Sửu, Mậu Thìn, Nhâm Tuất", "", "Kim"],
  ["Nhâm Ngọ, Kỷ Dậu, Giáp Thân, Giáp Tý", "", "Thủy"],
  ["Bính Tý, Kỷ Hợi, Ất Sửu, Nhâm Ngọ", "", "Hỏa"],
  ["Tân Mão, Bính Thân, Quý Mão, Nhâm Tuất", "", "Kim"],
  ["Mậu Tuất, Tân Dậu, Mậu Tuất, Tân Dậu", "", "Kim"],
  ["Đinh Tị, Quý Sửu, Đinh Mão, Bính Ngọ", "vượng", "Kim"],
  ["Kỷ Mão, Canh Ngọ, Giáp Dần, Đinh Mão", "vượng", "Hỏa"],
  ["Bính Tý, Ất Mùi, Bính Thìn, Ất Mùi", "", "Thổ"],
  ["Giáp Thìn, Đinh Mão, Giáp Tý, Mậu Thìn", "vượng", "Hỏa"],
  ["Ất Sửu, Giáp Thân, Giáp Thân, Tân Mùi", "nhược", "Kim"],
  ["Kỷ Tị, Kỷ Tị, Ất Dậu, Bính Tuất", "nhược", ""],
  ["Mậu Thìn, Mậu Ngọ, Mậu Thân, Kỷ Mùi", "vượng", "Kim"],
  ["Kỷ Dậu, Bính Dần, Canh Thân, Canh Thìn", "", "Mộc Hỏa"],
  ["Bính Thân, Canh Dần, Canh Thân, Tân Tị", "", "Mộc"],
  ["Nhâm Tuất, Nhâm Tý, Canh Thìn, Kỷ Mão", "", "Thổ"],
  ["Bính Thân, Mậu Tuất, Đinh Mão, Ất Tị", "vượng", "Kim"],
  ["Quý Hợi, Ất Mão, Nhâm Thân, Ất Tị", "vượng", "Hỏa"],
  ["Quý Hợi, Tân Dậu, Mậu Thân, Kỷ Mùi", "nhược", "Thổ"],
  ["Bính Dần, Canh Dần, Giáp Thân, Ất Sửu", "", "Hỏa"],
  ["Bính Tý, Kỷ Hợi, Bính Dần, Mậu Tý", "", "Mộc"],
  ["Nhâm Ngọ, Nhâm Dần, Nhâm Tuất, Canh Tuất", "", "Kim"],
  ["Quý Tị, Nhâm Tuất, Nhâm Ngọ, Nhâm Dần", "", "Kim"],
  ["Nhâm Thân, Mậu Thân, Canh Thìn, Giáp Thân", "vượng", "Thủy"],
  ["Nhâm Tuất, Mậu Thân, Canh Dần, Bính Tuất", "", "Hỏa"],
  ["Ất Dậu, Mậu Dần, Nhâm Ngọ, Canh Tuất", "", "Kim"],
  ["Canh Tuất, Mậu Dần, Quý Mùi, Quý Sửu", "", "Kim"],
  ["Bính Tý, Kỷ Hợi, Tân Dậu, Kỷ Hợi", "", "Thổ"],
  ["Nhâm Thân, Nhâm Dần, Bính Tý, Ất Mùi", "", "Mộc"],
  ["Canh Thân, Mậu Dần, Nhâm Tý, Giáp Thìn", "", "Mộc"],
  ["Canh Dần, Mậu Tý, Giáp Dần, Bính Dần", "vượng", "Hỏa"],
  ["Giáp Tý, Đinh Mão, Giáp Dần, Canh Ngọ", "vượng", "Hỏa"],
  ["Bính Ngọ, Giáp Ngọ, Bính Ngọ, Giáp Ngọ", "vượng", ""],
  ["Quý Dậu, Ất Sửu, Bính Thân, Bính Thân", "nhược", ""],
  ["Quý Tị, Ất Mão, Kỷ Hợi, Quý Dậu", "nhược", ""],
  ["Tân Tị, Bính Thân, Nhâm Dần, Canh Tuất", "", "Kim"],
  ["Đinh Sửu, Quý Mão, Bính Tuất, Tân Mão", "vượng", "Thủy"],
  ["Bính Dần, Giáp Ngọ, Bính Ngọ, Quý Tị", "vượng", ""],
  ["Ất Hợi, Mậu Dần, Bính Tý, Giáp Ngọ", "vượng", "Thổ"],
  ["Tân Tị, Canh Dần, Bính Thìn, Kỷ Sửu", "nhược", "Mộc"],
  ["Đinh Mùi, Ất Tị, Giáp Ngọ, Đinh Mão", "", "Mộc"],
  ["Mậu Ngọ, Ất Sửu, Mậu Tuất, Bính Thìn", "vượng", ""],
  ["Kỷ Hợi, Bính Dần, Đinh Hợi, Canh Tuất", "", "Thủy"],
  ["Đinh Sửu, Quý Sửu, Canh Tý, Ất Dậu", "", "Hỏa"],
  ["Giáp Thân, Canh Ngọ, Đinh Hợi, Nhâm Dần", "vượng", ""],
  ["Mậu Tuất, Bính Thìn, Ất Mùi, Bính Tuất", "nhược", ""],
  ["Canh Thân, Ất Dậu, Canh Tuất, Canh Thìn", "vượng", ""],
  ["Quý Mão, Mậu Ngọ, Nhâm Dần, Bính Ngọ", "nhược", ""],
  ["Kỷ Mão, Tân Mùi, Bính Tý, Tân Mão", "", "Kim"],
];

const KEYS = ["year", "month", "day", "hour"] as const;
function chartOf(text: string): BaziFullChart {
  const pillars = text.split(", ").map((p) => {
    const [stem, branch] = p.split(" ");
    return { stem: stem!, branch: branch! };
  });
  const entries = KEYS.map((key, i) => [key, pillars[i]!] as const);
  return {
    ...Object.fromEntries(entries),
    details: Object.fromEntries(entries.map(([key, pillar]) => [key, { pillar, hiddenStems: getHiddenStems(pillar.branch) }])),
  } as unknown as BaziFullChart;
}

const RESULTS = CASES.map(([pillars, verdict, used]) => ({
  pillars, verdict, used: used ? (used.split(" ") as Element[]) : [], ...analyzeYongShen(chartOf(pillars)),
}));

test("lá mẫu là tổ hợp trụ hợp lệ (Ngũ Hổ Độn, Ngũ Thử Độn)", () => {
  for (const [pillars] of CASES) {
    const [y, m, d, h] = pillars.split(", ").map((p) => p.split(" ") as [string, string]);
    const month = (BRANCHES.indexOf(m![1] as never) + 10) % 12;
    expect((STEMS.indexOf(y![0] as never) * 2 + 2 + month) % 10, pillars).toBe(STEMS.indexOf(m![0] as never));
    expect((STEMS.indexOf(d![0] as never) * 2 + BRANCHES.indexOf(h![1] as never)) % 10, pillars).toBe(STEMS.indexOf(h![0] as never));
  }
});

test("vượng nhược: không tụt dưới mức đã đo trên lá mẫu", () => {
  const labelled = RESULTS.filter((r) => r.verdict);
  const same = labelled.filter((r) => r.yongShen.dayMasterVerdict === r.verdict).length;
  const opposite = labelled.filter((r) => r.yongShen.dayMasterVerdict !== r.verdict && r.yongShen.dayMasterVerdict !== "trung hòa").length;
  if (process.env.CASEBOOK) process.stderr.write(JSON.stringify({ labelled: labelled.length, same, opposite }));
  expect(same).toBeGreaterThanOrEqual(18);
  expect(opposite).toBeLessThanOrEqual(1);
});

test("Dụng Thần: không tụt dưới mức đã đo trên lá mẫu", () => {
  const labelled = RESULTS.filter((r) => r.used.length);
  const first = labelled.filter((r) => r.used.includes(r.yongShen.dungThan[0]!)).length;
  const any = labelled.filter((r) => r.yongShen.dungThan.some((e) => r.used.includes(e))).length;
  if (process.env.CASEBOOK) process.stderr.write(JSON.stringify({ labelled: labelled.length, first, any, settled: labelled.filter((r) => r.yongShen.confidence !== "chưa kết luận").map((r) => r.used.includes(r.yongShen.dungThan[0]!)).reduce((a, x) => [a[0]! + +x, a[1]! + 1], [0, 0]), sizes: labelled.reduce((a, r) => a + r.yongShen.dungThan.length, 0) }));
  expect(first).toBeGreaterThanOrEqual(19);
  expect(any).toBeGreaterThanOrEqual(24);
});

test("không thông căn và trợ lực rất thấp thì báo dấu hiệu Tòng, không kết luận", () => {
  const { strength, yongShen } = analyzeYongShen(chartOf("Quý Dậu, Ất Sửu, Bính Thân, Bính Thân"));
  expect(strength.dayMasterStrength.scorePercentage).toBeLessThanOrEqual(DEFAULT_CONVENTIONS.followMaxPct);
  expect(strength.support!.roots).toEqual([]);
  expect(yongShen.confidence).toBe("chưa kết luận");
});

test("bảng Điều Hậu đủ 10 Can × 12 tháng và chỉ chứa Can hợp lệ", () => {
  for (const stem of STEMS) for (const branch of BRANCHES) {
    const cell = getMonthClimate(stem, branch);
    expect(cell, `${stem} ${branch}`).not.toBeNull();
    for (const s of cell!.stems) expect(STEMS).toContain(s);
  }
});
