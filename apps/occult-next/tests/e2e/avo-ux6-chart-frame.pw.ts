import { expect, test, type Page } from '@playwright/test';
import { openWorkspaceOptions } from './helpers/workspace-actions';

/** Khung lá số theo tọa độ tài liệu: không tùy chọn nào được làm nó đổi dù 1px. */
const frame = (page: Page) => page.locator('.traditional-chart').evaluate(node => {
  const r = node.getBoundingClientRect();
  return { x: Math.round(r.x + scrollX), y: Math.round(r.y + scrollY), width: Math.round(r.width), height: Math.round(r.height), viewBox: node.getAttribute('viewBox') };
});

async function generate(page: Page) {
  await page.goto('/tu-vi');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.traditional-palace')).toHaveCount(12);
}

for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [820, 1180], [390, 844]] as const) {
  test(`no option moves or resizes the chart at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await generate(page);
    const before = await frame(page);
    expect(before.viewBox).toBe('0 0 1120 1216');
    if (width >= 1200) expect(before).toMatchObject({ width: 1120, height: 1216 });

    await openWorkspaceOptions(page);
    expect(await frame(page)).toEqual(before);
    for (const name of ['Sao Lưu niên', 'Tứ Hóa', 'Phi Hóa']) {
      const box = page.getByLabel(name, { exact: true });
      for (let i = 0; i < 2; i++) { await box.click(); expect(await frame(page), name).toEqual(before); }
    }
    const relations = page.getByRole('button', { name: /Tam phương tứ chính/ });
    for (let i = 0; i < 2; i++) { await relations.click(); expect(await frame(page)).toEqual(before); }
    for (const name of ['Đại Vận', 'Lưu Niên', 'Tiểu Hạn', 'Lưu Nguyệt', 'Bản mệnh']) {
      const layer = page.getByRole('group', { name: 'Lớp thời gian' }).getByRole('button', { name, exact: true });
      if (await layer.isEnabled()) { await layer.click(); expect(await frame(page), name).toEqual(before); }
    }
    await page.locator('.workspace-options > summary').click();
    await page.getByRole('button', { name: 'Năm sau' }).click();
    expect(await frame(page)).toEqual(before);
  });
}

test('Phi Hóa is off until it is switched on', async ({ page }) => {
  await generate(page);
  await expect(page.locator('.phi-flow, .phi-target')).toHaveCount(0);
  await openWorkspaceOptions(page);
  await page.getByLabel('Phi Hóa', { exact: true }).check();
  await expect(page.locator('.phi-flow')).toHaveCount(4);
});

test('the chat is docked beside the chart on wide screens and never moves it', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await generate(page);
  const before = await frame(page);
  await expect(page.getByRole('heading', { name: 'Luận giải AI' })).toBeVisible();
  await expect(page.getByLabel('Câu hỏi của bạn')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Hỏi về lá số' })).toBeHidden();
  await page.locator('.traditional-palace').first().click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await frame(page)).toEqual(before);
});

test('the chat opens over the chart on laptops without moving it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await generate(page);
  const before = await frame(page);
  await page.getByRole('button', { name: 'Hỏi về lá số' }).click();
  await expect(page.getByRole('dialog', { name: 'Trợ lý Tử Vi' })).toBeVisible();
  await expect(page.getByLabel('Câu hỏi của bạn')).toBeVisible();
  expect(await frame(page)).toEqual(before);
});

test('no page scrolls sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/tu-vi', '/bat-tu', '/kinh-dich']) {
    await page.goto(path);
    const submit = page.getByRole('button', { name: 'Lập lá số', exact: true });
    if (await submit.count()) { await submit.click(); await expect(submit).toBeHidden(); }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
});

test('the exported PNG keeps the palace surfaces and colours', async ({ page }) => {
  await generate(page);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PNG' }).click();
  const stream = await (await pending).createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  const black = await page.evaluate(async data => {
    const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0; for (let i = 0; i < pixels.length; i += 4) if (pixels[i]! + pixels[i + 1]! + pixels[i + 2]! < 12) count++;
    return count / (pixels.length / 4);
  }, Buffer.concat(chunks).toString('base64'));
  expect(black).toBeLessThan(0.01);
});
