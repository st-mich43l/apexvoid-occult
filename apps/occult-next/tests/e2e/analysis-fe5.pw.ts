import { expect, test } from '@playwright/test';
import { openAnalysisDrawer, openWorkspaceOptions } from './helpers/workspace-actions';

for (const school of ['nam-phai', 'trung-chau']) {
  test(`released temporal analyses preserve school routing: ${school}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/tu-vi');
    await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
    await page.getByLabel('Trường phái').selectOption(school);
    await page.getByLabel('Năm xem').fill('2026');
    await page.getByRole('button', { name: 'Lập lá số' }).click();
    const analysis = await openAnalysisDrawer(page);
    const majorButton = analysis.getByRole('button', { name: 'Xem Đại Vận' });
    await expect(majorButton).toBeEnabled();
    await majorButton.click();
    const major = page.getByRole('region', { name: 'Đại Vận', exact: true });
    await expect(major).toContainText('0.5.5');
    await expect(major.getByRole('button', { name: 'Vận sau' })).toBeVisible();
    await analysis.getByRole('button', { name: 'Xem Lưu Nguyệt' }).click();
    const monthly = analysis.getByRole('region', { name: 'Lưu Nguyệt', exact: true });
    if (school === 'trung-chau') {
      await expect(monthly).toContainText('chưa hỗ trợ trường phái Trung Châu');
      await expect(monthly.getByLabel('Các tháng Lưu Nguyệt')).toHaveCount(0);
    } else {
      await expect(monthly).toContainText('0.3.0');
      await expect(monthly.getByLabel('Các tháng Lưu Nguyệt').getByRole('button')).not.toHaveCount(0);
    }
    await analysis.getByRole('button', { name: 'Đóng phân tích' }).click();
    await openWorkspaceOptions(page);
    await page.getByRole('button', { name: 'Năm sau' }).click();
    await expect(major).toHaveCount(0);
    await expect(monthly).toHaveCount(0);
  });
}

test('validates and resets the profile without replacing the generated chart', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tu-vi');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  const before = await page.locator('.traditional-metadata').first().textContent();
  await page.getByRole('button', { name: 'Hồ sơ', exact: true }).click();
  await page.getByLabel('Năm xem', { exact: true }).fill('1800');
  await page.getByRole('button', { name: 'Cập nhật lá số' }).click();
  await expect(page.getByRole('alert').first()).toContainText('1900');
  const metadata = page.locator('.traditional-metadata').first();
  await expect.poll(() => metadata.evaluate((node) => node.textContent)).toBe(before);
  await page.getByText('Cài đặt nâng cao và ngữ cảnh').click();
  await page.getByLabel('Tên', { exact: true }).fill('Hồ sơ thử nghiệm');
  await page.getByRole('button', { name: 'Đặt lại hồ sơ' }).click();
  await expect(page.getByLabel('Tên', { exact: true })).toHaveValue('');
  await expect.poll(() => metadata.evaluate((node) => node.textContent)).toBe(before);
});

test('shows separate temporal identities and selects an available Phi Hóa flow', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tu-vi');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await openWorkspaceOptions(page);
  await page.getByLabel('Phi Hóa', { exact: true }).check();
  await page.getByRole('button', { name: 'Lưu Nguyệt', exact: true }).click();
  await expect(page.getByText('Vị trí cung tháng; không phải Can Chi lịch của tháng.')).toBeVisible();
  const month = page.locator('.temporal-control button').filter({ hasText: /Tháng \d/ }).first();
  await month.click();
  await expect(month).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.traditional-palace.temporal-focus')).not.toHaveCount(0);
  await page.locator('.traditional-palace').first().click();
  const detail = page.getByRole('dialog', { name: /Chi tiết cung/ });
  const phi = detail.locator('.phi-choice').first();
  await expect(phi).toBeVisible();
  await phi.click();
  await expect(page.locator('.traditional-palace.phi-source')).toHaveCount(1);
  await expect(page.getByRole('status').filter({ hasText: /Phi / })).toBeVisible();
});

test('retains a selected cycle when switching modules and restores module navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tu-vi');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  const analysis = await openAnalysisDrawer(page);
  await analysis.getByRole('button', { name: 'Xem Đại Vận' }).click();
  const major = analysis.getByRole('region', { name: 'Đại Vận', exact: true });
  await expect(major.getByRole('button', { name: 'Vận sau' })).toBeEnabled();
  await major.getByRole('button', { name: 'Vận sau' }).click();
  const selected = await major.locator('.timeline button[aria-pressed="true"]').textContent();
  await analysis.getByRole('button', { name: 'Xem Lưu Nguyệt' }).click();
  await expect(major).toBeHidden();
  await analysis.getByRole('button', { name: 'Xem Đại Vận' }).click();
  await expect(major.locator('.timeline button[aria-pressed="true"]')).toHaveText(selected!);
  await analysis.getByRole('button', { name: 'Đóng phân tích' }).click();
  await page.getByRole('link', { name: /Trang chủ/ }).first().click();
  await page.getByRole('link', { name: 'Tử Vi', exact: true }).first().click();
  const restoredAnalysis = await openAnalysisDrawer(page);
  await expect(restoredAnalysis.getByRole('button', { name: 'Xem Đại Vận' })).toBeEnabled();
});
