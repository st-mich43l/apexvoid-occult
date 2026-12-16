import { expect, test } from '@playwright/test';

test('self-hosted application and CJK fonts render Vietnamese and chart characters', async ({ page }) => {
  await page.goto('/kinh-dich/luc-hao-co-ban');
  const result = await page.evaluate(async () => {
    const sample = 'Việt Nam · Đặng Thủy · bản mệnh';
    const face = await document.fonts.load('600 16px "Hanken Grotesk Variable"', sample);
    const display = await document.fonts.load('500 40px "Noto Serif Display Variable"', sample);
    const editorial = await document.fonts.load('400 18px "Source Serif 4 Variable"', sample);
    const cjk = await document.fonts.load('400 24px "Bazi CJK"', '甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥');
    const iching = await document.fonts.load('400 24px "Iching CJK"', '六爻五行父母兄弟子孫妻財官鬼');
    return { family: getComputedStyle(document.body).fontFamily, hanken: face.length, display: display.length, editorial: editorial.length, cjk: cjk.length, iching: iching.length };
  });
  expect(result.family).toContain('Hanken Grotesk Variable');
  expect(result.hanken).toBeGreaterThan(0);
  expect(result.display).toBeGreaterThan(0);
  expect(result.editorial).toBeGreaterThan(0);
  expect(result.cjk).toBeGreaterThan(0);
  expect(result.iching).toBeGreaterThan(0);
});
