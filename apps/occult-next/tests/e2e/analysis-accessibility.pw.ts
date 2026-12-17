import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openAnalysisDrawer } from './helpers/workspace-actions';
import { selectTheme } from './helpers/theme';

test('analysis modules are accessible in both appearances', async ({ page, browserName }, testInfo) => {
  test.skip(browserName !== 'chromium', 'representative axe and visual review uses pinned Chromium');
  await page.clock.setFixedTime(new Date('2026-06-01T12:00:00Z'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/tu-vi');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  const analysis = await openAnalysisDrawer(page);
  const modules = [
    ['Xem tổng quan cung', 'Tổng quan cung thử nghiệm'],
    ['Xem sáu trục năm', 'Sáu trục năm'],
    ['Xem Đại Vận', 'Đại Vận'],
    ['Xem Lưu Nguyệt', 'Lưu Nguyệt'],
  ];
  for (const theme of ['light', 'dark']) {
    await selectTheme(page, theme, { force: true });
    for (const [button, region] of modules) {
      await analysis.getByRole('button', { name: button, exact: true }).click();
      const panel = analysis.getByRole('region', { name: region, exact: true });
      await expect(panel).toBeVisible();
      if (button === 'Xem Đại Vận') await expect(panel).toContainText('0.5.5');
      if (button === 'Xem Lưu Nguyệt') await expect(panel).toContainText('0.3.0');
      if (button === 'Xem Đại Vận' || button === 'Xem Lưu Nguyệt') {
        await expect.poll(async () => panel.locator('.timeline').evaluate(element => {
          const selected = element.querySelector('[aria-pressed="true"]');
          if (!selected) return false;
          const outer = element.getBoundingClientRect();
          const inner = selected.getBoundingClientRect();
          return inner.left >= outer.left - 1 && inner.right <= outer.right + 1;
        })).toBe(true);
      }
      const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(report.violations, `${button} in ${theme}`).toEqual([]);
      await panel.screenshot({ path: testInfo.outputPath(`${button.replaceAll(' ', '-')}-${theme}.png`) });
    }
  }
});
