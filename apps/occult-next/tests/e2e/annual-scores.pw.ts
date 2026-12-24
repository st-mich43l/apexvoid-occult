import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('khí vận năm hiện dưới lá số, có giáp 12 năm và đổi năm xem được', async ({ page }) => {
  await page.goto('/tu-vi');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  const scores = page.getByRole('region', { name: 'Điểm khí vận năm' });
  await expect(scores.locator('.axis-row .axis-score')).toHaveCount(6);
  await expect(scores.locator('.year-reading')).toContainText('Cao nhất là');
  await expect(scores.locator('.cycle-year:not([disabled])')).toHaveCount(12);

  const family = scores.getByRole('button', { name: /^Gia đạo/ });
  await family.click();
  await expect(family).toHaveAttribute('aria-pressed', 'true');
  await expect(scores.getByRole('group', { name: /^Gia đạo từ/ })).toBeVisible();

  const other = scores.locator('.cycle-year:not([aria-current])').first();
  const year = (await other.locator('.sr-only').innerText()).match(/\d{4}/)![0];
  await other.click();
  await expect(scores.getByRole('heading', { level: 2 })).toHaveText(`Khí vận năm ${year}`);
  await expect(page.getByRole('group', { name: 'Năm xem hạn' })).toContainText(`Năm ${year}`);
  await expect(family).toHaveAttribute('aria-pressed', 'true');

  const evidence = scores.getByRole('button', { name: 'Xem căn cứ của gia đạo' });
  await evidence.click();
  const drawer = page.getByRole('dialog', { name: 'Phân tích lá số' });
  await expect(drawer.locator('.analysis-list button[aria-pressed="true"]')).toContainText('Gia đạo');
  await drawer.getByRole('button', { name: 'Đóng phân tích' }).click();
  await expect(evidence).toBeFocused();

  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const { violations } = await new AxeBuilder({ page }).include('.annual-scores').analyze();
    expect(violations.map(violation => violation.id)).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 800 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});
