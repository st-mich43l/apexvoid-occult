/**
 * Shell visual regression. Baselines are recorded in the pinned Playwright image,
 * so the comparison only runs there (PLAYWRIGHT_CONTAINER=1, as in CI).
 */
import { test, expect, type Page } from '@playwright/test';

test.skip(({ browserName }) => browserName !== 'chromium' || !process.env.PLAYWRIGHT_CONTAINER, 'runs in the pinned Chromium container');

async function open(page: Page, path: string, width: number, appearance: 'dark' | 'light') {
  await page.clock.setFixedTime(new Date('2026-06-01T12:00:00Z'));
  await page.emulateMedia({ colorScheme: appearance, reducedMotion: 'reduce' });
  await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
}
const shot = (page: Page, name: string) => expect(page).toHaveScreenshot(name, { mask: [page.getByTestId('app-version')], maxDiffPixelRatio: 0.002 });

for (const appearance of ['dark', 'light'] as const) {
  for (const [layout, width] of [['mobile', 390], ['tablet', 820], ['desktop', 1440]] as const) {
    test(`home and library: ${layout} ${appearance}`, async ({ page }) => {
      await open(page, '/', width, appearance);
      await shot(page, `home-${layout}-${appearance}.png`);
      await open(page, '/kinh-dich', width, appearance);
      await shot(page, `library-${layout}-${appearance}.png`);
    });
    test(`chart workspace: ${layout} ${appearance}`, async ({ page }) => {
      await open(page, '/tu-vi', width, appearance);
      await page.getByRole('button', { name: 'Lập lá số' }).click();
      await expect(page.locator('.traditional-palace')).toHaveCount(12);
      await expect(page.locator('.availability')).not.toContainText('Đang kiểm tra');
      await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); window.scrollTo({ top: 0, behavior: 'instant' }); });
      await shot(page, `workspace-${layout}-${appearance}.png`);
    });
  }
  test(`tablet drawer: ${appearance}`, async ({ page }) => {
    await open(page, '/', 820, appearance);
    await page.getByRole('button', { name: 'Mở điều hướng' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await shot(page, `drawer-${appearance}.png`);
  });
}
