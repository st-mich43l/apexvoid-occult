import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('generates the existing Lập Xuân fixture and preserves a separate draft', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/bat-tu');
  await expect(page.getByRole('button', { name: 'Lập lá số', exact: true })).toBeEnabled();
  await page.getByRole('combobox', { name: 'Năm', exact: true }).selectOption('2024');
  await page.getByRole('combobox', { name: 'Tháng', exact: true }).selectOption('2');
  await page.getByRole('combobox', { name: 'Ngày', exact: true }).selectOption('4');
  await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('Thân');
  await page.getByRole('combobox', { name: 'Giới tính', exact: true }).selectOption('M');
  await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Thông tin lịch' })).toContainText('Thời điểm tính (UTC): 2024-02-04 09:00:00 UTC');
  const pillars = page.getByRole('region', { name: 'Tứ Trụ' });
  await expect(pillars).toContainText('Giáp'); await expect(pillars).toContainText('Thìn');
  await expect(pillars).toContainText('Bính'); await expect(pillars).toContainText('Mậu'); await expect(pillars).toContainText('Canh');
  // Existing bazi-engine.test.ts independently specifies these facts for this fixture.
  await expect(pillars).toContainText('Phú Đăng Hoả');
  await expect(pillars).toContainText('Bình Địa Mộc');
  await expect(pillars).toContainText('Thất Sát');
  await expect(pillars).toContainText('Thiên Ấn');
  await expect(pillars).toContainText('Thực Thần');
  await expect(page.getByRole('region', { name: 'Ngũ Hành và Dụng Thần' })).toContainText('0–100%');
  await page.getByRole('button', { name: /Trụ Tháng/ }).click();
  await expect(page.getByLabel('Chi tiết trụ')).toContainText('Bính Dần');
  await expect(page.getByLabel('Chi tiết trụ')).toContainText('Lộc Thần');
  await page.getByRole('button', { name: 'Sửa ngày sinh' }).click();
  await page.getByRole('combobox', { name: 'Múi giờ', exact: true }).selectOption('8');
  await expect(page.getByText(/Hồ sơ đã thay đổi nhưng chưa áp dụng/)).toBeVisible();
  await page.getByRole('link', { name: /Trang chủ/ }).first().click();
  await page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'Bát Tự' }).click();
  await expect(page.getByRole('combobox', { name: 'Múi giờ', exact: true })).toHaveValue('8');
  await expect(page.getByRole('region', { name: 'Thông tin lịch' })).toContainText('UTC+7');
});

test('navigates periods and downloads text and PNG', async ({ page }) => {
  await page.goto('/bat-tu');
  await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Đại Vận Bát Tự' }).locator('.bazi-timeline button')).toHaveCount(10);
  await page.getByRole('region', { name: 'Đại Vận Bát Tự' }).locator('.bazi-timeline button').first().click();
  await expect(page.getByRole('region', { name: 'Đại Vận Bát Tự' })).toContainText('Đang xem:');
  await expect(page.getByText('Trước khởi vận').first()).toBeVisible();
  const textFile = page.waitForEvent('download'); await page.getByRole('button', { name: 'TXT' }).click();
  expect((await readFile((await (await textFile).path())!)).toString('utf8')).toContain('LÁ SỐ BÁT TỰ');
  const imageFile = page.waitForEvent('download'); await page.getByRole('button', { name: 'PNG' }).click();
  const png = await readFile((await (await imageFile).path())!);
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
});

test('copy and text exports use the generated chart after draft changes', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (value: string) => { (window as unknown as { copied: string }).copied = value; } } });
  });
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto('/bat-tu');
  await expect(page.getByRole('button', { name: 'Lập lá số', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
  await page.getByRole('button', { name: 'Sao chép', exact: true }).click();
  const before = await page.evaluate(() => (window as unknown as { copied: string }).copied);
  await page.getByRole('button', { name: 'Sửa ngày sinh' }).click();
  await page.getByRole('combobox', { name: 'Múi giờ', exact: true }).selectOption('8');
  await page.getByRole('button', { name: 'Sao chép', exact: true }).click();
  expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe(before);
  const pending = page.waitForEvent('download'); await page.getByRole('button', { name: 'TXT', exact: true }).click();
  expect((await readFile((await (await pending).path())!)).toString('utf8')).toBe(before);
});

test('marks the pre-cycle state without inventing an active period', async ({ page }) => {
  await page.clock.setFixedTime(new Date('1992-06-01T12:00:00Z'));
  await page.goto('/bat-tu');
  await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
  const luck = page.getByRole('region', { name: 'Đại Vận Bát Tự' });
  await expect(luck).toContainText('Chưa đến kỳ Đại Vận đầu tiên');
  await expect(luck.locator('.bazi-timeline button[aria-pressed="true"]')).toHaveCount(0);
  await expect(luck.getByRole('button', { name: 'Về vận hiện tại' })).toBeDisabled();
  await expect(page.getByRole('region', { name: 'Lưu Niên Bát Tự' })).toContainText('Trước khởi vận');
});

test('Bát Tự alias resolves to the native workspace', async ({ page }) => {
  await page.goto('/bazi');
  await expect(page).toHaveURL(/\/bat-tu$/);
  await expect(page.getByRole('heading', { name: 'Lá số Bát Tự' })).toBeVisible();
});

test('shows uncertain charts at Lập Xuân and uses the explicit offset for exact birth time', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/bat-tu');
  await page.getByRole('combobox', { name: 'Năm', exact: true }).selectOption('2024');
  await page.getByRole('combobox', { name: 'Tháng', exact: true }).selectOption('2');
  await page.getByRole('combobox', { name: 'Ngày', exact: true }).selectOption('4');
  await page.getByRole('combobox', { name: 'Giờ sinh', exact: true }).selectOption('Thân');
  await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
  const range = page.getByRole('region', { name: 'Khoảng giờ sinh' });
  await expect(range).toContainText('Quý Mão');
  await expect(range).toContainText('Giáp Thìn');
  const luck = page.getByRole('region', { name: 'Đại Vận Bát Tự' });
  await expect(luck).toContainText('Ước tính theo khoảng giờ sinh');
  await expect(luck.getByText('Đối chiếu lịch Gregorian', { exact: false })).toHaveCount(0);

  await page.getByRole('button', { name: 'Sửa ngày sinh' }).click();
  await page.getByRole('combobox', { name: 'Độ chính xác' }).selectOption('exact');
  await page.getByLabel('Giờ và phút sinh').fill('15:30');
  await page.getByLabel('Độ lệch UTC khác').fill('+07:06:30');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('button', { name: 'Cập nhật lá số' }).click();
  await expect(range).toHaveCount(0);
  const calendar = page.getByRole('region', { name: 'Thông tin lịch' });
  await expect(calendar).toContainText('15:30, giờ Thân, UTC+07:06:30');
  await calendar.getByText('Quy ước tính', { exact: true }).click();
  await expect(calendar).toContainText('2024-02-04 08:23:30 UTC');
  await expect(luck.getByText('Đối chiếu lịch Gregorian', { exact: false })).toBeVisible();
});
