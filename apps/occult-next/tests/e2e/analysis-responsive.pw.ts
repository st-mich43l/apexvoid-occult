import { test, expect } from '@playwright/test';
import { openAnalysisDrawer } from './helpers/workspace-actions';
import { selectTheme } from './helpers/theme';

test('analysis views fit the responsive workspace', async ({ page, browserName }, testInfo) => {
  test.setTimeout(120000);
  test.skip(browserName !== 'chromium', 'representative responsive matrix uses Chromium');
  await page.clock.setFixedTime(new Date('2026-06-01T12:00:00Z'));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tu-vi');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  const analysis = await openAnalysisDrawer(page);
  const modules = [
    ['Xem tổng quan cung', 'Tổng quan cung thử nghiệm', 'palace'],
    ['Xem sáu trục năm', 'Sáu trục năm', 'annual'],
    ['Xem Đại Vận', 'Đại Vận', 'major'],
    ['Xem Lưu Nguyệt', 'Lưu Nguyệt', 'monthly'],
  ];
  for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
    for (const theme of ['light', 'dark']) {
      await selectTheme(page, theme, { force: true });
      for (const [button, region, key] of modules) {
        await analysis.getByRole('button', { name: button, exact: true }).click();
        const panel = analysis.getByRole('region', { name: region, exact: true });
        await expect(panel).toBeVisible();
        if (key === 'major' || key === 'monthly') await expect(panel.locator('.timeline button').first()).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${width}px ${theme} ${key}`).toBe(true);
        if (width === 390 || width === 1440) await panel.screenshot({ path: testInfo.outputPath(`${key}-${width}-${theme}.png`) });
      }
    }
  }
});
