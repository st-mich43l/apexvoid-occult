import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { openWorkspaceOptions } from './helpers/workspace-actions';
import { selectTheme } from './helpers/theme';

const viewports = [
  { name: 'desktop-1366x768', width: 1366, height: 768 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'desktop-1920x1080', width: 1920, height: 1080 },
  { name: 'owner-2048x1046', width: 2048, height: 1046 },
  { name: 'desktop-2560x1440', width: 2560, height: 1440 },
  { name: 'tablet-portrait-768x1024', width: 768, height: 1024 },
  { name: 'mobile-portrait-390x844', width: 390, height: 844 },
  { name: 'mobile-landscape-844x390', width: 844, height: 390 },
] as const;

async function generate(page: Page, school: 'nam-phai' | 'trung-chau', solarDate = '1991-09-21') {
  await page.goto('/tu-vi');
  await page.getByLabel('Trường phái').selectOption(school);
  await page.getByLabel('Ngày sinh').fill(solarDate);
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.traditional-palace')).toHaveCount(12);
  await expect(page.locator('.profile')).toHaveCount(0);
  await expect.poll(() => page.locator('.traditional-chart').getAttribute('data-expected-stars')).not.toBeNull();
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('500 14px "Be Vietnam Pro"', 'Thiên Đồng Mệnh Tử Vi Á Â Đ ă đ ơ ư'),
      document.fonts.load('700 20px "Lora Variable"', 'Thiên Đồng Mệnh Tử Vi Á Â Đ ă đ ơ ư'),
    ]);
    await document.fonts.ready;
  });
}

async function inspectChart(page: Page) {
  return page.locator('.traditional-chart').evaluate(svg => {
    const root = svg as SVGSVGElement;
    const number = (name: string) => Number(root.getAttribute(name));
    const expected = JSON.parse(root.getAttribute('data-authoritative-star-columns') ?? '[]') as Array<{ branch: string; identity: string; column: string }>;
    const cells = [...root.querySelectorAll<SVGGElement>('.traditional-palace')];
    const rendered = cells.flatMap(cell => [...cell.querySelectorAll<SVGTextElement>('[data-star-identity]')].map(text => ({
      branch: cell.dataset.branch ?? '', identity: text.dataset.starIdentity ?? '',
      column: text.classList.contains('major-star') ? 'major' : text.getBBox().x + text.getBBox().width / 2 < Number(cell.dataset.cellWidth) / 2 ? 'benefic' : 'malefic',
    })));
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
    let overlaps: Array<{ branch: string; first: string; second: string }> = [];
    for (const cell of cells) {
      const nodes = [...cell.querySelectorAll<SVGTextElement>('text')];
      for (let i = 0; i < nodes.length; i += 1) for (let j = i + 1; j < nodes.length; j += 1) {
        // So phần mực của chữ, không so khung dòng: khung dòng của font luôn cao hơn con chữ.
        const ink = (node: SVGTextElement) => { const box = node.getBBox(); const size = Number.parseFloat(getComputedStyle(node).fontSize); return { x: box.x, width: box.width, y: Number(node.getAttribute('y')) - size * 0.8, height: size }; };
        const a = ink(nodes[i]!); const b = ink(nodes[j]!);
        if (a.width > 0 && b.width > 0 && a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5) overlaps.push({ branch: cell.dataset.branch ?? '', first: `${nodes[i]!.textContent ?? ''} (${a.x},${a.y},${a.width},${a.height})`, second: `${nodes[j]!.textContent ?? ''} (${b.x},${b.y},${b.width},${b.height})` });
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
    const fontFactor = root.querySelector<SVGTextElement>('[data-text-role="minor"]')?.getScreenCTM()?.a ?? chartBox.width / root.viewBox.baseVal.width;
    const fontMetrics = Object.fromEntries(['palace', 'major', 'minor', 'annotation', 'footer', 'center', 'cjk'].map(role => {
      const node = root.querySelector<SVGTextElement>(`[data-text-role="${role}"]`);
      if (!node) return [role, null];
      const computed = getComputedStyle(node);
      return [role, { intrinsic: Number.parseFloat(computed.fontSize), rendered: Number.parseFloat(computed.fontSize) * (node.getScreenCTM()?.a ?? fontFactor), family: computed.fontFamily, weight: computed.fontWeight }];
    }));
    const metricTexts = [...root.querySelectorAll<SVGTextElement>('[data-star-identity]')].slice(0, 30).map(node => node.textContent ?? '');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    const compareFonts = (family: string, weight: number, size: number) => {
      context.font = `${weight} ${size}px "${family}"`;
      const widths = metricTexts.map(text => context.measureText(text).width);
      return widths.reduce((sum, value) => sum + value, 0) / Math.max(1, widths.length);
    };
    return {
      intrinsic: { width: number('data-intrinsic-width'), height: number('data-intrinsic-height') },
      displayed: { width: chartBox.width, height: chartBox.height },
      viewport: { width: viewportBox.width, height: viewportBox.height, scrollWidth: viewport.scrollWidth, clientWidth: viewport.clientWidth, scrollHeight: viewport.scrollHeight, clientHeight: viewport.clientHeight },
      fitScale: fontFactor,
      fontSizes: { ...fontMetrics, minorBase: Number.parseFloat(style.fontSize), minorDisplayed: Number.parseFloat(style.fontSize) * fontFactor },
      expectedStars: expected.length,
      renderedStars: rendered.length,
      projected: expected,
      rendered,
      overlaps,
      clippedStars,
      clippedText,
      metadataLines: center.length,
      metadataInside: center.every(item => item.visible),
      phiExpected: number('data-phi-count'),
      phiRendered: new Set([...root.querySelectorAll<SVGTextElement>('[data-phi-identity]')].map(node => node.dataset.phiIdentity)).size,
      fonts: {
        beVietnamAverageWidth: compareFonts('Be Vietnam Pro', 500, 14),
        loraAverageWidth: compareFonts('Lora Variable', 800, 18),
        vietnameseGlyphs: document.fonts.check('500 14px "Be Vietnam Pro"', 'Thiên Đồng Mệnh Tử Vi Ất Đinh Quý Á Â Đ ă đ ơ ư'),
        loraLoaded: document.fonts.check('700 20px "Lora Variable"', 'Thiên Đồng Mệnh Tử Vi Á Â Đ ă đ ơ ư'),
        cjkGlyphs: document.fonts.check('400 14px "Noto Serif TC"', '子丑寅卯辰巳午未申酉戌亥'),
      },
    };
  });
}

test('UX-8 complete star semantics and measured chart fit at the required viewports', async ({ page }, testInfo: TestInfo) => {
  const runs: Array<Record<string, unknown>> = [];
  for (const school of ['nam-phai', 'trung-chau'] as const) {
    await generate(page, school);
    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      const scrolls = viewport.width <= 760;
      await expect.poll(async () => {
        const metrics = await inspectChart(page);
        // Điện thoại (≤760px): lá số rộng hơn khung và kéo ngang để chữ đọc được.
        return (scrolls ? metrics.displayed.width >= metrics.viewport.width : metrics.displayed.width <= metrics.viewport.width + 1)
          && metrics.displayed.height <= metrics.viewport.height + 1
          && (scrolls || metrics.viewport.scrollWidth <= metrics.viewport.clientWidth + 1)
          && metrics.viewport.scrollHeight <= metrics.viewport.clientHeight + 1;
      }).toBe(true);
      const metrics = await inspectChart(page);
      expect(metrics.expectedStars).toBeGreaterThan(0);
      expect(metrics.renderedStars).toBe(metrics.expectedStars);
      expect(metrics.rendered.map((star: { branch: string; identity: string; column: string }) => `${star.branch}|${star.identity}`).sort()).toEqual(metrics.projected.map((star: { branch: string; identity: string }) => `${star.branch}|${star.identity}`).sort());
      expect(metrics.rendered.map((star: { branch: string; identity: string; column: string }) => `${star.branch}|${star.identity}|${star.column}`).sort()).toEqual(metrics.projected.map((star: { branch: string; identity: string; column: string }) => `${star.branch}|${star.identity}|${star.column}`).sort());
      expect(metrics.overlaps, `${school} ${viewport.name}: overlapping labels`).toEqual([]);
      expect(metrics.clippedStars, `${school} ${viewport.name}: clipped star text`).toEqual([]);
      expect(metrics.clippedText, `${school} ${viewport.name}: clipped palace text`).toEqual([]);
      expect(metrics.metadataInside).toBe(true);
      expect(metrics.phiRendered).toBe(metrics.phiExpected);
      if (!scrolls) expect(metrics.viewport.scrollWidth).toBeLessThanOrEqual(metrics.viewport.clientWidth + 1);
      expect(metrics.viewport.scrollHeight).toBeLessThanOrEqual(metrics.viewport.clientHeight + 1);
      expect(metrics.intrinsic.width / metrics.intrinsic.height).toBeLessThan(1);
      expect(metrics.fonts.beVietnamAverageWidth).toBeGreaterThan(0);
      expect(metrics.fonts.loraAverageWidth).toBeGreaterThan(0);
      expect(metrics.fonts.vietnameseGlyphs).toBe(true);
      expect(metrics.fonts.loraLoaded).toBe(true);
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
      if (testInfo.project.name === 'chromium' && ['desktop-1366x768', 'desktop-1920x1080', 'owner-2048x1046', 'mobile-portrait-390x844'].includes(viewport.name)) {
        for (const appearance of ['dark', 'light'] as const) {
          await selectTheme(page, appearance);
          await page.locator('.chart-toolbar .toolbar-actions select').selectOption(appearance);
          await page.screenshot({ path: testInfo.outputPath(`avo-ux8-${school}-${viewport.name}-${appearance}.png`), fullPage: false, animations: 'disabled' });
        }
      }
    }
  }
  await writeFile(testInfo.outputPath('avo-ux8-chart-metrics.json'), JSON.stringify(runs, null, 2));
  await testInfo.attach('avo-ux8-chart-metrics.json', { body: JSON.stringify(runs, null, 2), contentType: 'application/json' });
});

test('UX-8 filters, PNG export, inspector dock, zoom, and fullscreen retain complete chart content', async ({ page }, testInfo) => {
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
  for (const theme of ['dark', 'light'] as const) {
    await page.locator('.chart-toolbar .toolbar-actions select').selectOption(theme);
    const exportedIdentities = page.evaluate(() => new Promise<string[]>(resolve => {
      const readExport = () => {
        const svg = document.querySelector<SVGSVGElement>('.traditional-chart-export .traditional-chart');
        if (!svg) return;
        const identities = [...svg.querySelectorAll<SVGTextElement>('[data-star-identity]')].map(node => node.dataset.starIdentity ?? '');
        if (identities.length > 0) { observer.disconnect(); resolve(identities); }
      };
      const observer = new MutationObserver(readExport);
      observer.observe(document.body, { childList: true, subtree: true });
      readExport();
    }));
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'PNG' }).click();
    const exported = page.locator('.traditional-chart-export .traditional-chart');
    await expect(exported).toHaveAttribute('data-expected-stars', String(starCount));
    expect(await exportedIdentities).toHaveLength(starCount);
    const png = await downloadPromise;
    await png.saveAs(testInfo.outputPath(`avo-ux8-full-detail-${theme}.png`));
    expect(await png.path()).toBeTruthy();
  }

  await page.locator('.traditional-palace').first().click();
  await expect(page.getByRole('dialog', { name: /Chi tiết cung/ })).toBeVisible();
  await expect(page.locator('.dialog-content .star-list .inspector-star')).not.toHaveCount(0);
  await page.getByRole('button', { name: 'Đóng', exact: true }).click();

  if (testInfo.project.name === 'chromium') {
    await page.setViewportSize({ width: 2048, height: 1046 });
    await expect(page.locator('.palace-detail .inspector-star')).not.toHaveCount(0);
    await expect(page.getByLabel('Câu hỏi của bạn')).toBeVisible();
  }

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
  await page.getByLabel('Thu phóng lá số').fill('100');

  await page.getByRole('button', { name: 'Toàn màn hình' }).click();
  await expect.poll(() => page.locator('.chart-workspace').evaluate(node => node.matches(':fullscreen') || node.classList.contains('immersive'))).toBe(true);
  const immersiveBounds = await page.locator('.traditional-chart-viewport').evaluate(node => {
    const viewport = node.getBoundingClientRect();
    const chart = node.querySelector('svg')!.getBoundingClientRect();
    return { viewport: { width: viewport.width, height: viewport.height }, chart: { width: chart.width, height: chart.height }, screen: { width: innerWidth, height: innerHeight } };
  });
  expect(immersiveBounds.chart.width).toBeLessThanOrEqual(immersiveBounds.screen.width);
  expect(immersiveBounds.chart.height).toBeLessThanOrEqual(immersiveBounds.viewport.height + 1);
  await page.keyboard.press('Escape');
  await expect.poll(() => page.locator('.chart-workspace').evaluate(node => !node.matches(':fullscreen') && !node.classList.contains('immersive'))).toBe(true);
});

test('dense synthetic profiles retain every authoritative star in its semantic column', async ({ page }, testInfo: TestInfo) => {
  await page.setViewportSize({ width: 2048, height: 1046 });
  for (const [school, date] of [['nam-phai', '1984-02-29'], ['trung-chau', '1976-11-08']] as const) {
    await generate(page, school, date);
    const svg = page.locator('.traditional-chart');
    const expected = JSON.parse((await svg.getAttribute('data-authoritative-star-columns')) ?? '[]') as Array<{ branch: string; identity: string; column: string }>;
    const actual = await svg.locator('[data-star-identity]').evaluateAll(nodes => nodes.map(node => {
      const text = node as SVGTextElement;
      return { branch: text.dataset.starCell, identity: text.dataset.starIdentity, column: text.classList.contains('major-star') ? 'major' : text.getBBox().x + text.getBBox().width / 2 < 140 ? 'benefic' : 'malefic' };
    }));
    expect(actual.map(item => `${item.branch}|${item.identity}|${item.column}`).sort()).toEqual(expected.map(item => `${item.branch}|${item.identity}|${item.column}`).sort());
    expect(new Set(actual.map(item => `${item.branch}|${item.identity}`)).size).toBe(actual.length);
    const metrics = await inspectChart(page);
    expect(metrics.expectedStars).toBe(actual.length);
    expect(metrics.clippedStars).toEqual([]);
    expect(metrics.clippedText).toEqual([]);
    expect(metrics.overlaps).toEqual([]);
    if (testInfo.project.name === 'chromium' && school === 'nam-phai') {
      const densestBranch = await svg.locator('.traditional-palace').evaluateAll(nodes => nodes
        .map(node => ({ branch: (node as SVGGElement).dataset.branch ?? '', count: node.querySelectorAll('[data-star-identity]').length }))
        .sort((a, b) => b.count - a.count)[0]!.branch);
      await selectTheme(page, 'dark');
      await svg.locator(`.traditional-palace[data-branch="${densestBranch}"]`).screenshot({ path: testInfo.outputPath('avo-ux8-dense-palace-closeup-dark.png'), animations: 'disabled' });
    }
  }
});
