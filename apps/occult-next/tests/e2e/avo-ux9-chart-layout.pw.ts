import { expect, test, type Page } from '@playwright/test';
import { openWorkspaceOptions } from './helpers/workspace-actions';

const box = (page: Page, selector: string) => page.locator(selector).first().evaluate(node => {
  const r = node.getBoundingClientRect();
  return { left: Math.round(r.left + scrollX), top: Math.round(r.top + scrollY), right: Math.round(r.right + scrollX), width: Math.round(r.width), height: Math.round(r.height) };
});

async function generate(page: Page) {
  await page.goto('/tu-vi');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.traditional-palace')).toHaveCount(12);
}

for (const [width, height] of [[2560, 1330], [2048, 1046], [1920, 1080]] as const) {
  test(`chart, palace detail and chat stand side by side at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await generate(page);
    const chart = await box(page, '.traditional-chart');
    const detail = await box(page, '.palace-detail');
    const chat = await box(page, '.assistant-drawer');
    expect(chart.width).toBeGreaterThanOrEqual(960);
    expect(detail.left).toBeGreaterThan(chart.right);
    expect(chat.left).toBeGreaterThan(detail.right);
    expect(chat.width).toBeGreaterThanOrEqual(420);
    for (const panel of [detail, chat]) {
      expect(Math.abs(panel.top - chart.top)).toBeLessThanOrEqual(1);
      expect(Math.abs(panel.height - chart.height)).toBeLessThanOrEqual(3);
    }
    expect((await box(page, '.app-header .brand')).left).toBe(chart.left);
    expect((await box(page, '.page-actions')).right).toBe(chat.right);
    await expect(page.getByRole('button', { name: 'Hỏi về lá số' })).toBeHidden();
  });
}

test('the chat stays beside the chart on a 1440px laptop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await generate(page);
  const chart = await box(page, '.traditional-chart');
  const chat = await box(page, '.assistant-drawer');
  expect(chart.width).toBe(960);
  expect(chat.left).toBeGreaterThan(chart.right);
  expect(chat.width).toBeGreaterThanOrEqual(380);
});

for (const [width, height] of [[2560, 1330], [1440, 900], [1280, 800], [390, 844]] as const) {
  test(`no display option moves or resizes the chart at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await generate(page);
    const before = await box(page, '.traditional-chart');
    await expect(page.locator('.phi-flow, .phi-target')).toHaveCount(0);
    await openWorkspaceOptions(page);
    for (const name of ['Sao Lưu niên', 'Tứ Hóa', 'Phi Hóa']) {
      const option = page.getByLabel(name, { exact: true });
      for (let i = 0; i < 2; i += 1) { await option.click(); expect(await box(page, '.traditional-chart'), name).toEqual(before); }
    }
    const relations = page.getByRole('button', { name: /Tam phương tứ chính/ });
    for (let i = 0; i < 2; i += 1) { await relations.click(); expect(await box(page, '.traditional-chart')).toEqual(before); }
  });
}

test('the footer is one quiet line at the bottom of the window', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1300 });
  await page.goto('/tu-vi');
  const footer = await box(page, '.app-footer');
  expect(footer.top + footer.height).toBe(1300);
  expect(footer.height).toBeLessThanOrEqual(70);
});
