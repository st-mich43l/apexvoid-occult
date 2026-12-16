import { expect, test } from '@playwright/test';
import { openWorkspaceOptions } from './helpers/workspace-actions';

const acceptanceViewports = [
  { name: 'laptop-1024x768', width: 1024, height: 768 },
  { name: 'laptop-1280x720', width: 1280, height: 720 },
  { name: 'laptop-1366x768', width: 1366, height: 768 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'desktop-1920x1080', width: 1920, height: 1080 },
  { name: 'desktop-2560x1440', width: 2560, height: 1440 },
  { name: 'tablet-portrait-768x1024', width: 768, height: 1024 },
  { name: 'tablet-landscape-1024x768', width: 1024, height: 768 },
  { name: 'mobile-320x568', width: 320, height: 568 },
  { name: 'mobile-360x800', width: 360, height: 800 },
  { name: 'mobile-390x844', width: 390, height: 844 },
  { name: 'mobile-430x932', width: 430, height: 932 },
  { name: 'mobile-landscape-844x390', width: 844, height: 390 },
];

async function generate(page: import('@playwright/test').Page) {
  await page.goto('/tu-vi');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.traditional-palace')).toHaveCount(12);
  await page.evaluate(async () => { await document.fonts.ready; return true; });
  await expect(page.locator('.traditional-chart-viewport')).toBeVisible();
}

for (const viewport of acceptanceViewports) {
  test(`the fixed-ratio chart shows all palaces without inner scrolling at ${viewport.name}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await generate(page);

    const geometry = await page.evaluate(() => {
      const region = document.querySelector<HTMLElement>('.traditional-chart-viewport')!;
      const chart = document.querySelector<SVGSVGElement>('.traditional-chart')!;
      const bounds = (element: Element) => {
        const rect = element.getBoundingClientRect();
        return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
      };
      const palaces = [...chart.querySelectorAll<SVGGElement>('.traditional-palace')];
      const chartBounds = bounds(chart);
      const scaleX = chartBounds.width / Number(chart.dataset.intrinsicWidth);
      const scaleY = chartBounds.height / Number(chart.dataset.intrinsicHeight);
      const cells = palaces.map(cell => {
        const left = chartBounds.left + Number(cell.dataset.cellX) * scaleX;
        const top = chartBounds.top + Number(cell.dataset.cellY) * scaleY;
        const width = Number(cell.dataset.cellWidth) * scaleX;
        const height = Number(cell.dataset.cellHeight) * scaleY;
        return { left, top, right: left + width, bottom: top + height, width, height };
      });
      const essentials = palaces.flatMap(cell => [...cell.querySelectorAll<SVGTextElement>('text')].map(element => ({
        ...bounds(element), className: element.getAttribute('class') ?? '', branch: cell.dataset.branch,
        palace: bounds(cell.querySelector('.palace-boundary')!),
      })));
      return {
        region: bounds(region), chart: chartBounds, cells, essentials,
        scrollWidth: region.scrollWidth, clientWidth: region.clientWidth,
        scrollHeight: region.scrollHeight, clientHeight: region.clientHeight,
        transform: getComputedStyle(document.querySelector<HTMLElement>('.traditional-chart-stage')!).transform,
      };
    });

    expect(geometry.cells).toHaveLength(12);
    expect(geometry.transform).toBe('none');
    // AVO-UX-6: dưới 761px lá số giữ cỡ đọc được (rộng 780px) và kéo ngang trong khung; trang không tràn ngang.
    const scrollsSideways = viewport.width <= 760;
    if (scrollsSideways) {
      expect(geometry.chart.width).toBeGreaterThanOrEqual(779);
      expect(geometry.scrollWidth).toBeGreaterThan(geometry.clientWidth);
    } else {
      expect(geometry.chart.left).toBeGreaterThanOrEqual(geometry.region.left - 1);
      expect(geometry.chart.top).toBeGreaterThanOrEqual(geometry.region.top - 1);
      expect(geometry.chart.right).toBeLessThanOrEqual(geometry.region.right + 1);
      expect(geometry.chart.bottom).toBeLessThanOrEqual(geometry.region.bottom + 1);
      expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 1);
    }
    expect(geometry.scrollHeight).toBeLessThanOrEqual(geometry.clientHeight + 1);
    const pageGeometry = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
    expect(pageGeometry.width).toBeLessThanOrEqual(pageGeometry.clientWidth + 1);
    for (const cell of geometry.cells) {
      expect(cell.top).toBeGreaterThanOrEqual(geometry.region.top - 1);
      expect(cell.bottom).toBeLessThanOrEqual(geometry.region.bottom + 1);
      if (!scrollsSideways) {
        expect(cell.left).toBeGreaterThanOrEqual(geometry.region.left - 1);
        expect(cell.right).toBeLessThanOrEqual(geometry.region.right + 1);
      }
    }
    for (const part of geometry.essentials) {
      expect(part.width, JSON.stringify(part)).toBeGreaterThan(0);
      expect(part.height, JSON.stringify(part)).toBeGreaterThan(0);
      expect(part.left).toBeGreaterThanOrEqual(part.palace.left - 1);
      expect(part.top).toBeGreaterThanOrEqual(part.palace.top - 1);
      expect(part.right).toBeLessThanOrEqual(part.palace.right + 1);
      expect(part.bottom).toBeLessThanOrEqual(part.palace.bottom + 1);
    }
    for (let a = 0; a < geometry.cells.length; a += 1) {
      for (let b = a + 1; b < geometry.cells.length; b += 1) {
        const left = geometry.cells[a]!;
        const right = geometry.cells[b]!;
        const overlapWidth = Math.min(left.right, right.right) - Math.max(left.left, right.left);
        const overlapHeight = Math.min(left.bottom, right.bottom) - Math.max(left.top, right.top);
        expect(overlapWidth > 1 && overlapHeight > 1, `${viewport.name}: palace regions overlap`).toBe(false);
      }
    }

    if (['laptop-1366x768', 'desktop-1920x1080', 'tablet-portrait-768x1024', 'mobile-390x844', 'mobile-landscape-844x390'].includes(viewport.name)) {
      await page.screenshot({ path: testInfo.outputPath(`avo-ux3-${viewport.name}-dark.png`), fullPage: false, animations: 'disabled' });
    }
  });
}

test('dense overview renders every star and palace detail retains the full list', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await generate(page);
  const palaces = await page.locator('.traditional-palace').all();
  const counts = await Promise.all(palaces.map(palace => palace.locator('.minor-star').count()));
  const palace = palaces[counts.indexOf(Math.max(...counts))]!;
  const total = await palace.locator('.minor-star').count();
  expect(total).toBeGreaterThan(0);
  expect(await palace.locator('.minor-star[aria-hidden="true"]').count()).toBe(0);
  expect(await palace.locator('.minor-star').evaluateAll(stars => stars.every(star => getComputedStyle(star).display !== 'none' && getComputedStyle(star).visibility !== 'hidden'))).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('avo-ux3-dense-chart.png'), fullPage: false, animations: 'disabled' });

  await palace.click();
  await expect(page.getByRole('dialog', { name: /Chi tiết cung/ })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('avo-ux3-selected-palace-detail.png'), fullPage: false, animations: 'disabled' });
  const inspector = page.locator('.dialog-content .inspector-content');
  const inspectorCount = await inspector.locator('.star-list .inspector-star').count();
  expect(inspectorCount).toBeGreaterThanOrEqual(total);
  await page.getByRole('button', { name: 'Cung sau' }).click();
  await expect(page.getByRole('dialog', { name: /Chi tiết cung/ })).toBeVisible();
  await expect(inspector.locator('h2')).not.toHaveText((await palace.locator('.text-palace').textContent()) ?? '');
});

test('every palace opens its detail without leaving the chart overview', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await generate(page);
  for (const palace of await page.locator('.traditional-palace').all()) {
    const branch = await palace.getAttribute('data-branch');
    await palace.click();
    await expect(page.locator('.dialog-content .palace-sub')).toContainText(branch ?? '');
    await page.getByRole('button', { name: 'Đóng', exact: true }).click();
    await expect(page.locator('.traditional-chart-viewport')).toBeVisible();
  }
});

test('resize, rotation, fonts, themes and temporal overlays keep the chart fitted', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await generate(page);
  // AVO-UX-6: dưới 761px lá số rộng 780px và kéo ngang trong khung, chỉ cần vừa theo chiều dọc.
  const expectFit = async (sideways = false) => {
    await expect.poll(() => page.locator('.traditional-chart-viewport').evaluate((region, sideways) => {
      const rect = region.querySelector('.traditional-chart')!.getBoundingClientRect();
      const bounds = region.getBoundingClientRect();
      const horizontal = sideways ? rect.width >= 779 && region.scrollWidth > region.clientWidth : rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1;
      return horizontal && rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1;
    }, sideways)).toBe(true);
  };
  await page.setViewportSize({ width: 390, height: 844 });
  await expectFit(true);
  await page.setViewportSize({ width: 844, height: 390 });
  await expectFit();
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.evaluate(async () => { await document.fonts.ready; return true; });
  await page.getByLabel('Giao diện', { exact: true }).selectOption('light');
  await expect(page.locator('.workspace-options')).not.toHaveAttribute('open', '');
  await openWorkspaceOptions(page);
  await page.getByRole('button', { name: 'Lưu Niên', exact: true }).click();
  await expect(page.locator('.traditional-palace.temporal-focus')).not.toHaveCount(0);
  await expectFit();
});

test('actual-size view permits intentional scrolling and fit returns to the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await generate(page);
  await page.getByRole('button', { name: 'Kích thước tự nhiên' }).click();
  await expect(page.locator('.traditional-chart-viewport')).toHaveClass(/actual-size/);
  await expect.poll(() => page.locator('.traditional-chart-viewport').evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
  await page.getByRole('button', { name: 'Vừa màn hình' }).click();
  await expect(page.locator('.traditional-chart-viewport')).not.toHaveClass(/actual-size/);
  await expect.poll(() => page.locator('.traditional-chart-viewport').evaluate(node => node.scrollHeight <= node.clientHeight + 1)).toBe(true);
});

test('fullscreen opens and Escape restores the normal application shell', async ({ page, browserName }, testInfo) => {
  test.skip(browserName !== 'chromium', 'Fullscreen visual acceptance is captured in Chromium.');
  await page.setViewportSize({ width: 1366, height: 768 });
  await generate(page);
  await page.getByRole('button', { name: 'Toàn màn hình' }).click();
  await expect.poll(() => page.locator('.chart-workspace').evaluate(node => node.matches(':fullscreen') || node.classList.contains('immersive'))).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('avo-ux3-fullscreen.png'), fullPage: false, animations: 'disabled' });
  await page.keyboard.press('Escape');
  await expect.poll(() => page.locator('.chart-workspace').evaluate(node => !node.matches(':fullscreen') && !node.classList.contains('immersive'))).toBe(true);
});

test('light and dark chart screenshots and full-detail PNG export', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await generate(page);
  for (const appearance of ['dark', 'light'] as const) {
    await page.getByLabel('Giao diện', { exact: true }).selectOption(appearance);
    await page.screenshot({ path: testInfo.outputPath(`avo-ux3-chart-${appearance}.png`), fullPage: false, animations: 'disabled' });
  }
  const visibleStarCount = await page.locator('.traditional-chart .minor-star').count();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PNG' }).click();
  await expect.poll(() => page.locator('.traditional-chart-export .minor-star').count()).toBe(visibleStarCount);
  const download = await downloadPromise;
  await download.saveAs(testInfo.outputPath('avo-ux3-full-detail.png'));
});
