/**
 * The deployed application as a visitor meets it: SvelteKit plus the React routes,
 * served by the production Nginx. Used on the CI image and again on production.
 */
import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

// Production sits behind a rate-limiting ingress; SITE_PACED=1 rehearses that over http.
const paced = Boolean(process.env.SITE_PACED) || process.env.SITE_URL!.startsWith('https:');
const problems = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const found: string[] = [];
  problems.set(page, found);
  page.on('console', (message) => { if (message.type() === 'error') found.push(`console: ${message.text()}`); });
  page.on('pageerror', (error) => found.push(`exception: ${error.message}`));
  page.on('response', (response) => { if (response.status() >= 400 && !response.url().includes('khong-co')) found.push(`${response.status()} ${response.url()}`); });
});
test.afterEach(async ({ page }) => {
  // The ingress limits request rates; let the bucket refill between visits.
  if (paced) await page.waitForTimeout(4_000);
});
const expectClean = (page: Page, allow = /$^/) => expect(problems.get(page)!.filter((p) => !allow.test(p))).toEqual([]);

async function expectPng(page: Page, button: string) {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: button }).click();
  const bytes = await readFile((await (await pending).path())!);
  expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(bytes.length).toBeGreaterThan(20_000);
}

test('home leads to a generated and exportable chart', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Khám phá bản mệnh');
  await page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'Tử Vi' }).click();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.chart-grid .palace')).toHaveCount(12);
  await expectPng(page, 'PNG');
  expectClean(page);
});

test('the full Tử Vi application keeps its analysis, chat and export', async ({ page }) => {
  await page.goto('/tu-vi');
  await page.getByRole('link', { name: /Mở bản phân tích đầy đủ/ }).first().click();
  await expect(page).toHaveURL(/\/legacy\/tu-vi$/);
  await expect(page.getByRole('img', { name: /Lá số Tử Vi/ }).first()).toBeVisible();
  await expect(page.locator('.chat-section').first()).toBeVisible();
  await expect(page.getByRole('region', { name: 'Cấu trúc 12 cung và sáu trục khí vận' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Module vận khí' })).toBeVisible();
  await page.getByRole('radio', { name: 'Trung Châu' }).check({ force: true });
  await expectPng(page, 'Tải ảnh PNG');
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Trung Châu' })).toBeChecked();
  await page.getByRole('link', { name: '← Void Occult' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Khám phá bản mệnh');
  expectClean(page);
});

test('native Bát Tự and Kinh Dịch articles work at their URLs', async ({ page }) => {
  for (const path of ['/bat-tu', '/bazi']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: 'Lá số Bát Tự' })).toBeVisible();
    await expect(page).toHaveURL(/\/bat-tu$/);
    await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Tứ Trụ' })).toBeVisible();
  }
  await page.goto('/legacy/bat-tu');
  await expect(page.getByRole('heading', { name: 'Lá Số Bát Tự' })).toBeVisible();
  for (const path of ['/kinh-dich/luc-hao-co-ban', '/kinh-dich/luc-hao-nang-cao', '/kinh-dich/luc-hao-dai-thanh']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    await expect(page.locator('article.iching-reader')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Đường dẫn' }).getByRole('link', { name: 'Kinh Dịch' })).toHaveAttribute('href', '/kinh-dich');
  }
  expectClean(page);
});

test('history, refresh and theme survive crossing between the applications', async ({ page }) => {
  await page.goto('/tu-vi');
  await page.getByRole('combobox', { name: 'Giao diện', exact: true }).selectOption('light');
  const nav = page.getByRole('navigation', { name: 'Điều hướng chính' });
  await nav.getByRole('link', { name: 'Bát Tự' }).click();
  await expect(page.getByRole('heading', { name: 'Lá số Bát Tự' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Lá số Tử Vi' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'Lá số Bát Tự' })).toBeVisible();
  await page.goto('/kinh-dich');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('link', { name: /Luận giải căn bản/ }).click();
  await expect(page).toHaveURL(/\/kinh-dich\/luc-hao-co-ban$/);
  expectClean(page);
});

test('mobile navigation reaches every area', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Điều hướng chính' });
  await expect(nav.getByRole('link')).toHaveCount(4);
  await nav.getByRole('link', { name: 'Kinh Dịch' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Kinh Dịch');
  await nav.getByRole('link', { name: 'Bát Tự' }).click();
  await expect(page.getByRole('heading', { name: 'Lá số Bát Tự' })).toBeVisible();
  expectClean(page);
});

test('unknown addresses show a real not-found page', async ({ page }) => {
  const response = await page.goto('/khong-co-trang-nay');
  expect(response!.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Không tìm thấy trang' })).toBeVisible();
  await page.getByRole('link', { name: 'Về trang chủ' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Khám phá bản mệnh');
  // The 404 document itself is logged by the browser as a failed load.
  expectClean(page, /404/);
});

test('the production workspace opens released analysis and preserves school routing', async ({ page }) => {
  await page.goto('/tu-vi');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.chart-grid .palace')).toHaveCount(12);
  await page.locator('.toolbar-more summary').click();
  await page.getByRole('button', { name: 'Phân tích', exact: true }).click();
  const analysis = page.getByRole('dialog', { name: 'Phân tích lá số' });
  await expect(analysis).toBeVisible();
  const availability = analysis.locator('.availability-status');
  for (const [button, region, release] of [
    ['Xem tổng quan cung', 'Tổng quan cung thử nghiệm', 'Cấu trúc 12 cung · Có sẵn (1.1.0-experimental)'],
    ['Xem sáu trục năm', 'Sáu trục năm', 'Sáu trục khí vận · Có sẵn (0.11.0)'],
    ['Xem Đại Vận', 'Đại Vận', 'Đại Vận · Có sẵn (0.5.5)'],
    ['Xem Lưu Nguyệt', 'Lưu Nguyệt', 'Lưu Nguyệt · Có sẵn (0.3.0)'],
  ]) {
    await analysis.getByRole('button', { name: button, exact: true }).click();
    await expect(analysis.getByRole('region', { name: region, exact: true })).toBeVisible();
    await expect(availability).toContainText(release);
  }
  await expect(analysis.getByRole('region', { name: 'Lưu Nguyệt', exact: true })).toContainText('0.3.0');
  await analysis.getByRole('button', { name: 'Đóng phân tích' }).click();
  await expect(analysis).toBeHidden();
  await page.getByRole('button', { name: 'Hồ sơ' }).click();
  await page.getByRole('combobox', { name: 'Trường phái', exact: true }).selectOption('trung-chau');
  await page.getByRole('button', { name: 'Cập nhật lá số' }).click();
  await page.locator('.toolbar-more summary').click();
  await page.getByRole('button', { name: 'Phân tích', exact: true }).click();
  const routedAnalysis = page.getByRole('dialog', { name: 'Phân tích lá số' });
  await expect(routedAnalysis).toBeVisible();
  await routedAnalysis.getByRole('button', { name: 'Xem Lưu Nguyệt', exact: true }).click();
  await expect(routedAnalysis.getByRole('region', { name: 'Lưu Nguyệt', exact: true })).toContainText('chưa hỗ trợ trường phái Trung Châu');
  expectClean(page);
});

test('native assistant uses a controlled interpretation fixture', async ({ page }) => {
  await page.route('**/api/interpret', route => route.fulfill({ status: 200, contentType: 'text/event-stream', body: 'event: delta\ndata: "Luận giải kiểm thử"\n\nevent: done\ndata: {}\n\n' }));
  await page.goto('/tu-vi');
  await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
  await page.locator('.toolbar-more summary').click();
  await page.getByRole('button', { name: 'Luận giải AI', exact: true }).click();
  const assistant = page.getByRole('dialog', { name: 'Trợ lý Tử Vi' });
  await expect(assistant).toBeVisible();
  const question = assistant.getByRole('textbox', { name: 'Câu hỏi của bạn' });
  await question.fill('Kiểm thử');
  await assistant.getByRole('button', { name: 'Gửi câu hỏi' }).click();
  await expect(assistant.getByLabel('Luận giải AI')).toContainText('Luận giải kiểm thử');
  await assistant.getByRole('button', { name: 'Đóng trợ lý' }).click();
  await expect(assistant).toBeHidden();
  await expect(page.locator('.toolbar-more summary')).toBeFocused();
  expectClean(page);
});
