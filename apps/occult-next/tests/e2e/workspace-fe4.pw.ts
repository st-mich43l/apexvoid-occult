import { expect, test } from '@playwright/test';
import { openAnalysisDrawer, openWorkspaceOptions } from './helpers/workspace-actions';

test('keeps the generated chart separate from draft profile edits', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tu-vi');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
  await page.getByLabel('Trường phái').selectOption('nam-phai');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.traditional-metadata').first()).toContainText('Nam Phái');
  await page.getByRole('button', { name: 'Hồ sơ', exact: true }).click();
  await page.getByLabel('Trường phái').selectOption('trung-chau');
  await expect(page.getByLabel('Trường phái')).toHaveValue('trung-chau');
  await page.getByRole('button', { name: 'Đóng hồ sơ' }).click();
  await expect(page.locator('.traditional-metadata').first()).toContainText('Nam Phái');
  await page.getByRole('button', { name: 'Hồ sơ', exact: true }).click();
  await expect(page.getByLabel('Trường phái')).toHaveValue('trung-chau');
  await page.getByRole('button', { name: 'Đóng hồ sơ' }).click();
  await expect(page.locator('.traditional-metadata').first()).toContainText('Nam Phái');
});

test('navigates annual years and exposes authoritative related palaces', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tu-vi');
  await page.getByLabel('Năm xem').fill('2026');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await openWorkspaceOptions(page);
  await page.getByRole('button', { name: 'Năm sau' }).click();
  await expect(page.getByRole('group', { name: 'Năm xem hạn' })).toContainText('Năm 2027');
  await openWorkspaceOptions(page);
  await expect(page.getByRole('button', { name: /Tam phương tứ chính/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.traditional-palace.related')).toHaveCount(3);
  await expect(page.getByText(/Xung chiếu:/)).toBeVisible();
});

for (const school of ['nam-phai', 'trung-chau']) {
  test(`loads released analysis for ${school} and clears it on annual-year changes`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/tu-vi');
    await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
    await page.getByLabel('Trường phái').selectOption(school);
    await page.getByRole('button', { name: 'Lập lá số' }).click();
    const analysis = await openAnalysisDrawer(page);
    const annual = analysis.getByRole('button', { name: 'Xem sáu trục năm' });
    await expect(annual).toBeEnabled();
    await annual.click();
    await expect(page.getByRole('region', { name: 'Sáu trục năm' })).toContainText(school === 'nam-phai' ? '0.12.0' : '0.2.0');
    await analysis.getByRole('button', { name: 'Đóng phân tích' }).click();
    await openWorkspaceOptions(page);
    await page.getByRole('button', { name: 'Năm sau' }).click();
    await expect(page.getByRole('dialog', { name: 'Phân tích lá số' })).toHaveCount(0);
  });
}
