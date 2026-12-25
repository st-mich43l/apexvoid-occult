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

  const reasons = scores.getByRole('region', { name: /^Vì sao gia đạo/ });
  await expect(reasons).toBeVisible();
  const shown = (await family.locator('.axis-score').innerText()).trim();
  await expect(reasons.getByRole('heading', { level: 3 })).toHaveText(`Vì sao gia đạo ${shown}`);

  const palaces = scores.getByRole('button', { name: 'Điểm 12 cung' });
  await palaces.click();
  await page.getByRole('dialog', { name: 'Phân tích lá số' }).getByRole('button', { name: 'Đóng phân tích' }).click();
  await expect(palaces).toBeFocused();

  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const { violations } = await new AxeBuilder({ page }).include('.annual-scores').analyze();
    expect(violations.map(violation => violation.id)).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 800 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test('cách tính mới chỉ hiện ở đường dẫn xem trước và giải thích theo ba lớp', async ({ page }) => {
  await page.goto('/tu-vi');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  const scores = page.getByRole('region', { name: 'Điểm khí vận năm' });
  await expect(scores.locator('.axis-score')).toHaveCount(6);
  await expect(scores.locator('.preview-note')).toHaveCount(0);

  await page.goto('/tu-vi?khi-van=moi');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(scores.locator('.preview-note')).toContainText('chưa phát hành');
  await expect(scores.locator('.axis-score')).toHaveCount(6);
  await expect(scores.locator('.layer-reasons > li')).toHaveCount(3);
  const read = (text: string) => Number(text.replace('−', '-').replace('+', '').replace(',', '.'));
  const parts = (await scores.locator('.layer-reasons .reason-points').allInnerTexts()).map(read);
  const shown = read(await scores.locator('.axis-row[aria-pressed="true"] .axis-score').innerText());
  expect(parts.reduce((sum, part) => sum + part, 50)).toBeCloseTo(shown, 5);

  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const { violations } = await new AxeBuilder({ page }).include('.annual-scores').analyze();
    expect(violations.map(violation => violation.id)).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 800 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});
