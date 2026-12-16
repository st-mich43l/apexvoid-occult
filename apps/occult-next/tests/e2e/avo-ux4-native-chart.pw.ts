import { expect, test } from '@playwright/test';

const viewports = [
  { name: 'desktop-1280x720', width: 1280, height: 720 },
  { name: 'desktop-1366x768', width: 1366, height: 768 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'desktop-1920x1080', width: 1920, height: 1080 },
  { name: 'desktop-2560x1440', width: 2560, height: 1440 },
  { name: 'desktop-3440x1440', width: 3440, height: 1440 },
  { name: 'tablet-768x1024', width: 768, height: 1024 },
  { name: 'mobile-390x844', width: 390, height: 844 },
  { name: 'mobile-landscape-844x390', width: 844, height: 390 },
] as const;

async function generate(page: import('@playwright/test').Page, school: 'nam-phai' | 'trung-chau') {
  await page.goto('/tu-vi');
  await page.getByLabel('Trường phái').selectOption(school);
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.traditional-palace')).toHaveCount(12);
}

test('native chart geometry and complete star lists across supported viewports', async ({ page }, testInfo) => {
  for (const viewport of viewports) {
    for (const school of ['nam-phai', 'trung-chau'] as const) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await generate(page, school);

      const metrics = await page.evaluate(() => {
        const region = document.querySelector<HTMLElement>('.traditional-chart-viewport')!;
        const grid = document.querySelector<SVGSVGElement>('.traditional-chart')!;
        const cells = [...document.querySelectorAll<SVGGElement>('.traditional-palace')];
        const rect = (element: Element) => {
          const box = element.getBoundingClientRect();
          return { x: box.x, y: box.y, right: box.right, bottom: box.bottom, width: box.width, height: box.height };
        };
        return {
          region: rect(region),
          grid: rect(grid),
          gridTransform: getComputedStyle(grid).transform,
          stageTransform: getComputedStyle(document.querySelector('.traditional-chart-stage')!).transform,
          starFontSize: Number.parseFloat(getComputedStyle(document.querySelector('.traditional-palace .minor-star')!).fontSize),
          cells: cells.map(cell => ({ ...rect(cell.querySelector('.palace-boundary')!), stars: cell.querySelectorAll('.minor-star').length })),
          hiddenStars: cells.reduce((count, cell) => count + [...cell.querySelectorAll<SVGTextElement>('.minor-star')].filter(star => getComputedStyle(star).visibility === 'hidden' || getComputedStyle(star).display === 'none').length, 0),
          documentWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
        };
      });

      expect(metrics.cells).toHaveLength(12);
      expect(metrics.hiddenStars).toBe(0);
      expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewportWidth + 1);
      expect(metrics.gridTransform).toBe('none');
      expect(metrics.stageTransform).toBe('none');
      if (viewport.width > 900) expect(metrics.starFontSize).toBeGreaterThanOrEqual(12);
      if (viewport.width >= 1280) {
        expect(metrics.grid.width).toBeLessThanOrEqual(metrics.region.width + 1);
        expect(metrics.grid.height).toBeLessThanOrEqual(metrics.region.height + 1);
      }
      for (const cell of metrics.cells) {
        expect(cell.width).toBeGreaterThan(0);
        expect(cell.height).toBeGreaterThan(0);
        expect(cell.x).toBeGreaterThanOrEqual(metrics.region.x - 1);
        expect(cell.y).toBeGreaterThanOrEqual(metrics.region.y - 1);
        // AVO-UX-6: dưới 761px lá số rộng 780px và kéo ngang trong khung.
        if (viewport.width > 760) expect(cell.right).toBeLessThanOrEqual(metrics.region.right + 1);
        expect(cell.bottom).toBeLessThanOrEqual(metrics.region.bottom + 1);
      }
      const starTextFits = await page.locator('.traditional-palace').evaluateAll(cells => cells.every(cell => {
        const bounds = cell.querySelector<SVGRectElement>('.palace-boundary')!.getBBox();
        return [...cell.querySelectorAll<SVGTextElement>('.major-star, .minor-star')].every(star => {
          const box = star.getBBox();
          return box.x >= bounds.x - 1 && box.y >= bounds.y - 1 && box.x + box.width <= bounds.x + bounds.width + 1 && box.y + box.height <= bounds.y + bounds.height + 1;
        });
      }));
      expect(starTextFits).toBe(true);

      await page.getByLabel('Giao diện', { exact: true }).selectOption('dark');
      await page.screenshot({
        path: testInfo.outputPath(`avo-ux4-${school}-${viewport.name}-dark.png`),
        fullPage: false,
        animations: 'disabled',
      });
      if (['desktop-1366x768', 'desktop-1920x1080', 'desktop-2560x1440', 'mobile-390x844', 'mobile-landscape-844x390'].includes(viewport.name)) {
        await page.getByLabel('Giao diện', { exact: true }).selectOption('light');
        await page.screenshot({
          path: testInfo.outputPath(`avo-ux4-${school}-${viewport.name}-light.png`),
          fullPage: false,
          animations: 'disabled',
        });
        await page.getByLabel('Giao diện', { exact: true }).selectOption('dark');
      }

      await page.getByRole('button', { name: 'Kích thước tự nhiên' }).click();
      await expect(page.locator('.traditional-chart-viewport.actual-size')).toBeVisible();
      const naturalSize = await page.locator('.traditional-chart-viewport').evaluate(region => ({
        width: region.scrollWidth,
        height: region.scrollHeight,
        clientWidth: region.clientWidth,
        clientHeight: region.clientHeight,
        transforms: [...region.querySelectorAll<HTMLElement>('.traditional-chart-stage, .traditional-chart')].map(element => getComputedStyle(element).transform),
        chartWidth: Math.round(region.querySelector('.traditional-chart')!.getBoundingClientRect().width),
        chartHeight: Math.round(region.querySelector('.traditional-chart')!.getBoundingClientRect().height),
        intrinsicWidth: Number(region.querySelector<SVGSVGElement>('.traditional-chart')!.getAttribute('data-intrinsic-width')),
        intrinsicHeight: Number(region.querySelector<SVGSVGElement>('.traditional-chart')!.getAttribute('data-intrinsic-height')),
      }));
      expect(naturalSize.chartWidth).toBe(naturalSize.intrinsicWidth);
      expect(naturalSize.chartHeight).toBe(naturalSize.intrinsicHeight);
      if (naturalSize.chartWidth > naturalSize.clientWidth || naturalSize.chartHeight > naturalSize.clientHeight) {
        expect(naturalSize.width > naturalSize.clientWidth || naturalSize.height > naturalSize.clientHeight).toBe(true);
      }
      expect(naturalSize.transforms.every(transform => transform === 'none')).toBe(true);
      await page.getByRole('button', { name: 'Vừa màn hình' }).click();
      if (viewport.width <= 600 || viewport.name === 'mobile-landscape-844x390') {
        const fittedStarCount = await page.locator('.traditional-chart .minor-star').count();
        expect(fittedStarCount).toBeGreaterThan(0);
        await page.getByRole('button', { name: 'Kích thước tự nhiên' }).click();
        await expect(page.locator('.traditional-chart .minor-star')).toHaveCount(fittedStarCount);
        const naturalStarsVisible = await page.locator('.traditional-chart .minor-star').evaluateAll(stars => stars.every(star => getComputedStyle(star).visibility === 'visible'));
        expect(naturalStarsVisible).toBe(true);
        await page.getByRole('button', { name: 'Vừa màn hình' }).click();
        await page.locator('.traditional-palace').first().click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await expect(page.locator('.dialog-content .inspector-content .star-list .inspector-star').first()).toBeVisible();
        await page.screenshot({ path: testInfo.outputPath(`avo-ux4-${school}-${viewport.name}-full-stars.png`), fullPage: false, animations: 'disabled' });
        await page.keyboard.press('Escape');
      }
    }
  }
});
