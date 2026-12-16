/**
 * Fetch the faces the chart will need while the page is idle. Without this the
 * first chart render triggers the downloads itself and lays out twice.
 */
const SAMPLE_VIETNAMESE = 'Lá số Tử Vi Mệnh Thân Thiên Đồng Cự Môn Phụ Mẫu Phúc Đức Điền Trạch Quan Lộc Nô Bộc';
const SAMPLE_BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
const SAMPLE_VIETNAMESE_EXTENDED = 'Á Â Ã È É Ê Ì Í Ò Ó Ô Õ Ù Ú Ý ă đ ĩ ũ ơ ư';

export function warmChartFonts(): void {
  const load = () => {
    for (const [font, sample] of [
      ['400 13px "Roboto Condensed Variable"', `${SAMPLE_VIETNAMESE} ${SAMPLE_VIETNAMESE_EXTENDED}`],
      ['600 14px "Roboto Condensed Variable"', `${SAMPLE_VIETNAMESE} ${SAMPLE_VIETNAMESE_EXTENDED}`],
      ['400 14px "Be Vietnam Pro"', SAMPLE_VIETNAMESE],
      ['500 13px "Be Vietnam Pro"', SAMPLE_VIETNAMESE],
      ['600 14px "Be Vietnam Pro"', SAMPLE_VIETNAMESE],
      ['700 18px "Be Vietnam Pro"', SAMPLE_VIETNAMESE],
      ['400 14px "Noto Serif TC"', SAMPLE_BRANCHES]
    ] as const) void document.fonts.load(font, sample).catch(() => []);
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 1500 });
  else setTimeout(load, 200);
}
