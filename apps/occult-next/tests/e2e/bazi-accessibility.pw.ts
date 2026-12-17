import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { selectTheme } from './helpers/theme';

test('Bát Tự responsive workspace, accessibility and profile privacy', async ({ page, browserName }, testInfo) => {
  test.skip(browserName !== 'chromium', 'representative responsive/axe matrix uses Chromium');
  test.setTimeout(120000);
  await page.clock.setFixedTime(new Date('2026-06-01T12:00:00Z'));
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/bat-tu');
  await expect(page.getByRole('button', { name: 'Lập lá số', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
  for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
    for (const theme of ['dark', 'light']) {
      await selectTheme(page, theme);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px ${theme}`).toBe(true);
      if (width === 390 || width === 1440) {
        await expect.poll(async () => page.locator('.bazi-timeline').evaluate(element => { const active = element.querySelector('[aria-pressed="true"]'); if (!active) return true; const outer = element.getBoundingClientRect(); const inner = active.getBoundingClientRect(); return inner.left >= outer.left - 1 && inner.right <= outer.right + 1; })).toBe(true);
        const report = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
        expect(report.violations, `${width}px ${theme}`).toEqual([]);
        for (const [name, region] of [['pillars','Tứ Trụ'], ['elements','Ngũ Hành và Dụng Thần'], ['luck','Đại Vận Bát Tự'], ['annual','Lưu Niên Bát Tự']]) {
          await page.getByRole('region', { name: region, exact: true }).screenshot({ path: testInfo.outputPath(`${name}-${width}-${theme}.png`) });
        }
      }
    }
  }
  expect(await page.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith('bazi.form')))).toEqual([]);
  expect(page.url()).not.toContain('1991');
});
