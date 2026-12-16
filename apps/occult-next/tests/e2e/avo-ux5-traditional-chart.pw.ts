import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { openWorkspaceOptions } from './helpers/workspace-actions';

const viewports = [
  { name: 'desktop-1366x768', width: 1366, height: 768 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'desktop-1920x1080', width: 1920, height: 1080 },
  { name: 'desktop-2560x1440', width: 2560, height: 1440 },
  { name: 'tablet-portrait-768x1024', width: 768, height: 1024 },
  { name: 'mobile-portrait-390x844', width: 390, height: 844 },
  { name: 'mobile-landscape-844x390', width: 844, height: 390 },
] as const;

async function generate(page: Page, school: 'nam-phai' | 'trung-chau') {
  await page.goto('/tu-vi');
  await page.getByLabel('Trường phái').selectOption(school);
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.traditional-palace')).toHaveCount(12);
  await expect.poll(() => page.locator('.traditional-chart').getAttribute('data-expected-stars')).not.toBeNull();
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('400 12.5px "Roboto Condensed Variable"', 'Thiên Đồng Mệnh Tử Vi'),
      document.fonts.load('400 12.5px "Be Vietnam Pro"', 'Thiên Đồng Mệnh Tử Vi'),
    ]);
    await document.fonts.ready;
  });
}

async function inspectChart(page: Page) {
  return page.locator('.traditional-chart').evaluate(svg => {
    const root = svg as SVGSVGElement;
    const number = (name: string) => Number(root.getAttribute(name));
    const expected = JSON.parse(root.getAttribute('data-projected-star-identities') ?? '[]') as string[];
    const cells = [...root.querySelectorAll<SVGGElement>('.traditional-palace')];
    const rendered = cells.flatMap(cell => [...cell.querySelectorAll<SVGTextElement>('[data-star-identity]')].map(text => `${cell.dataset.branch}|${text.dataset.starIdentity}`));
    const clippedStars: Array<{ branch: string; star: string; box: { x: number; y: number; width: number; height: number }; cell: { x: number; y: number; width: number; height: number } }> = [];
    const clippedText: Array<{ branch: string; text: string; box: { x: number; y: number; width: number; height: number }; cell: { x: number; y: number; width: number; height: number } }> = [];
    for (const cell of cells) {
      const region = cell.querySelector<SVGRectElement>('.palace-boundary')!.getBBox();
      for (const node of [...cell.querySelectorAll<SVGTextElement>('text')]) {
        const box = node.getBBox();
        const visible = box.x >= region.x - 0.75 && box.y >= region.y - 0.75 && box.x + box.width <= region.x + region.width + 0.75 && box.y + box.height <= region.y + region.height + 0.75;
        if (!visible) {
          const detail = {
            branch: cell.dataset.branch ?? '', text: node.textContent ?? '',
            box: { x: box.x, y: box.y, width: box.width, height: box.height },
            cell: { x: region.x, y: region.y, width: region.width, height: region.height },
          };
          if (node.hasAttribute('data-star-identity')) clippedStars.push({ ...detail, star: node.dataset.starIdentity ?? '' });
          else clippedText.push(detail);
        }
      }
    }
    const center = [...root.querySelectorAll<SVGTextElement>('.traditional-metadata text')].map(node => {
      const box = node.getBBox();
      const left = number('data-center-x'); const top = number('data-center-y');
      const right = left + number('data-center-width'); const bottom = top + number('data-center-height');
      return { text: node.textContent ?? '', visible: box.x >= left - 0.75 && box.y >= top - 0.75 && box.x + box.width <= right + 0.75 && box.y + box.height <= bottom + 0.75 };
    });
    const viewport = root.closest('.traditional-chart-viewport')!;
    const viewportBox = viewport.getBoundingClientRect();
    const chartBox = root.getBoundingClientRect();
    const style = getComputedStyle(root.querySelector('[data-text-role="minor"]') ?? root);
    const fontFactor = chartBox.width / root.viewBox.baseVal.width;
    const metricTexts = [...root.querySelectorAll<SVGTextElement>('[data-star-identity]')].slice(0, 30).map(node => node.textContent ?? '');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    const compareFonts = (family: string) => {
      context.font = `400 12.5px "${family}"`;
      const widths = metricTexts.map(text => context.measureText(text).width);
      return widths.reduce((sum, value) => sum + value, 0) / Math.max(1, widths.length);
    };
    return {
      intrinsic: { width: number('data-intrinsic-width'), height: number('data-intrinsic-height') },
      displayed: { width: chartBox.width, height: chartBox.height },
      viewport: { width: viewportBox.width, height: viewportBox.height, scrollWidth: viewport.scrollWidth, clientWidth: viewport.clientWidth, scrollHeight: viewport.scrollHeight, clientHeight: viewport.clientHeight },
      fitScale: fontFactor,
      fontSizes: { minorBase: Number.parseFloat(style.fontSize), minorDisplayed: Number.parseFloat(style.fontSize) * fontFactor },
      expectedStars: expected.length,
      renderedStars: rendered.length,
      projected: expected,
      rendered,
      clippedStars,
      clippedText,
      metadataLines: center.length,
      metadataInside: center.every(item => item.visible),
      phiExpected: number('data-phi-count'),
      phiRendered: new Set([...root.querySelectorAll<SVGTextElement>('[data-phi-identity]')].map(node => node.dataset.phiIdentity)).size,
      fonts: {
        hankenAverageWidth: compareFonts('Hanken Grotesk Variable'),
        vietnameseGlyphs: document.fonts.check('400 14px "Hanken Grotesk Variable"', 'Thiên Đồng Mệnh Tử Vi Ất Đinh Quý'),
        cjkGlyphs: document.fonts.check('400 14px "Noto Serif TC"', '子丑寅卯辰巳午未申酉戌亥'),
      },
    };
  });
}

test('traditional chart keeps every projected star inside the fitted chart at required viewports', async ({ page }, testInfo: TestInfo) => {
  const runs: Array<Record<string, unknown>> = [];
  for (const school of ['nam-phai', 'trung-chau'] as const) {
    await generate(page, school);
    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await expect.poll(async () => {
        const metrics = await inspectChart(page);
        // AVO-UX-6: dưới 761px lá số rộng 780px và kéo ngang trong khung, chỉ cần vừa theo chiều dọc.
        const fitsWidth = viewport.width <= 760
          ? metrics.viewport.scrollWidth > metrics.viewport.clientWidth
          : metrics.displayed.width <= metrics.viewport.width + 1 && metrics.viewport.scrollWidth <= metrics.viewport.clientWidth + 1;
        return fitsWidth
          && metrics.displayed.height <= metrics.viewport.height + 1
          && metrics.viewport.scrollHeight <= metrics.viewport.clientHeight + 1;
      }).toBe(true);
      const metrics = await inspectChart(page);
      expect(metrics.expectedStars).toBeGreaterThan(0);
      expect(metrics.renderedStars).toBe(metrics.expectedStars);
      expect([...metrics.projected].sort()).toEqual([...metrics.rendered].sort());
      expect(metrics.clippedStars, `${school} ${viewport.name}: clipped star text`).toEqual([]);
      expect(metrics.clippedText, `${school} ${viewport.name}: clipped palace text`).toEqual([]);
      expect(metrics.metadataInside).toBe(true);
      expect(metrics.phiRendered).toBe(metrics.phiExpected);
      if (viewport.width > 760) expect(metrics.viewport.scrollWidth).toBeLessThanOrEqual(metrics.viewport.clientWidth + 1);
      expect(metrics.viewport.scrollHeight).toBeLessThanOrEqual(metrics.viewport.clientHeight + 1);
      expect(metrics.intrinsic.width / metrics.intrinsic.height).toBeLessThan(1);
      expect(metrics.fonts.hankenAverageWidth).toBeGreaterThan(0);
      expect(metrics.fonts.vietnameseGlyphs).toBe(true);
      expect(metrics.fonts.cjkGlyphs).toBe(true);

      runs.push({
        school,
        viewport: viewport.name,
        intrinsic: metrics.intrinsic,
        displayed: metrics.displayed,
        fitScale: metrics.fitScale,
        expectedStars: metrics.expectedStars,
        renderedStars: metrics.renderedStars,
        clippedStarCount: metrics.clippedStars.length,
        clippedTextCount: metrics.clippedText.length,
        metadataInside: metrics.metadataInside,
        phiExpected: metrics.phiExpected,
        phiRendered: metrics.phiRendered,
        actualFontSizes: metrics.fontSizes,
        fontWidthsAndCoverage: metrics.fonts,
      });
      if (testInfo.project.name === 'chromium' && ['desktop-1366x768', 'desktop-1920x1080', 'mobile-portrait-390x844'].includes(viewport.name)) {
        for (const appearance of ['dark', 'light'] as const) {
          await page.getByLabel('Giao diện', { exact: true }).selectOption(appearance);
          await page.screenshot({ path: testInfo.outputPath(`avo-ux5-${school}-${viewport.name}-${appearance}.png`), fullPage: false, animations: 'disabled' });
        }
      }
    }
  }
  await writeFile(testInfo.outputPath('avo-ux5-chart-metrics.json'), JSON.stringify(runs, null, 2));
  await testInfo.attach('avo-ux5-chart-metrics.json', { body: JSON.stringify(runs, null, 2), contentType: 'application/json' });
});

test('temporal filters preserve their explicit selection, all stars remain in the full-size export, and details are readable', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await generate(page, 'nam-phai');
  const chart = page.locator('.traditional-chart');
  const allProjected = await chart.getAttribute('data-projected-star-identities');
  expect(JSON.parse(allProjected ?? '[]').length).toBeGreaterThan(0);

  await openWorkspaceOptions(page);
  await page.getByLabel('Sao Lưu niên').uncheck();
  const withoutAnnual = JSON.parse((await chart.getAttribute('data-projected-star-identities')) ?? '[]') as string[];
  expect(withoutAnnual.length).toBeLessThanOrEqual(JSON.parse(allProjected ?? '[]').length);
  await page.getByLabel('Sao Lưu niên').check();
  await page.getByLabel('Tứ Hóa', { exact: true }).uncheck();
  expect(await chart.locator('[data-star-identity*="mutagen"]').count()).toBe(0);
  await page.getByLabel('Tứ Hóa', { exact: true }).check();

  for (const layer of ['Bản mệnh', 'Đại Vận', 'Lưu Niên', 'Tiểu Hạn', 'Lưu Nguyệt']) {
    const control = page.getByRole('button', { name: layer, exact: true });
    if (await control.isEnabled()) {
      await control.click();
      await expect(control).toHaveAttribute('aria-pressed', 'true');
    }
  }
  const relationshipToggle = page.getByRole('button', { name: /Tam phương tứ chính/ });
  await expect(chart.locator('.relationship-line')).toHaveCount(3);
  await relationshipToggle.click();
  await expect(chart.locator('.relationship-line')).toHaveCount(0);
  await relationshipToggle.click();
  await expect(chart.locator('.relationship-line')).toHaveCount(3);

  const starCount = await chart.locator('[data-star-identity]').count();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PNG' }).click();
  const exported = page.locator('.traditional-chart-export .traditional-chart');
  await expect(exported).toHaveAttribute('data-expected-stars', String(starCount));
  expect(await exported.locator('[data-star-identity]').count()).toBe(starCount);
  const png = await downloadPromise;
  await png.saveAs(testInfo.outputPath('avo-ux5-full-detail.png'));
  expect(await png.path()).toBeTruthy();

  await page.locator('.traditional-palace').first().click();
  await expect(page.getByRole('dialog', { name: /Chi tiết cung/ })).toBeVisible();
  await expect(page.locator('.dialog-content .star-list .inspector-star')).not.toHaveCount(0);
  await page.getByRole('button', { name: 'Đóng', exact: true }).click();

  await page.getByLabel('Thu phóng lá số').evaluate((element: HTMLInputElement) => {
    element.value = '150';
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect.poll(() => page.locator('.traditional-chart-viewport').evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
  await page.getByRole('button', { name: 'Kích thước tự nhiên' }).click();
  await expect(page.locator('.traditional-chart-viewport')).toHaveClass(/actual-size/);
  expect(await chart.locator('[data-star-identity]').count()).toBe(starCount);
  await page.getByRole('button', { name: 'Vừa màn hình' }).click();

  await page.getByRole('button', { name: 'Toàn màn hình' }).click();
  await expect.poll(() => page.locator('.chart-workspace').evaluate(node => node.matches(':fullscreen') || node.classList.contains('immersive'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => page.locator('.chart-workspace').evaluate(node => !node.matches(':fullscreen') && !node.classList.contains('immersive'))).toBe(true);
});
