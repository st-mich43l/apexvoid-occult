import { expect, test } from '@playwright/test';
import { openWorkspaceOptions } from './helpers/workspace-actions';
import { selectTheme } from './helpers/theme';

async function generate(page: import('@playwright/test').Page, school: 'nam-phai' | 'trung-chau') {
  await page.goto('/tu-vi');
  await page.getByLabel('Trường phái').selectOption(school);
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.traditional-palace')).toHaveCount(12);
}

test('traditional palace anatomy, two schools, temporal filters, font glyphs and PNG projection', async ({ page }, testInfo) => {
  for (const school of ['nam-phai', 'trung-chau'] as const) {
    await generate(page, school);
    await expect(page.locator('.traditional-metadata')).toContainText(school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu');
    const chartRegion = page.locator('.traditional-chart-viewport');
    expect(await chartRegion.evaluate(node => node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1)).toBe(true);

    const geometry = await page.locator('.traditional-palace').evaluateAll(cells => {
      const columns = [...new Set(cells.map(cell => Number(cell.getAttribute('data-cell-x'))))].sort((a, b) => a - b);
      const rows = [...new Set(cells.map(cell => Number(cell.getAttribute('data-cell-y'))))].sort((a, b) => a - b);
      return cells.map(cell => [cell.getAttribute('data-branch'), columns.indexOf(Number(cell.getAttribute('data-cell-x'))) + 1, rows.indexOf(Number(cell.getAttribute('data-cell-y'))) + 1]);
    });
    expect(geometry).toHaveLength(12);
    expect(new Set(geometry.map(row => row[0])).size).toBe(12);
    expect(geometry).toContainEqual(['Tỵ', 1, 1]);
    expect(geometry).toContainEqual(['Ngọ', 2, 1]);
    expect(geometry).toContainEqual(['Mùi', 3, 1]);
    expect(geometry).toContainEqual(['Thân', 4, 1]);
    expect(geometry).toContainEqual(['Thìn', 1, 2]);
    expect(geometry).toContainEqual(['Dậu', 4, 2]);
    expect(geometry).toContainEqual(['Mão', 1, 3]);
    expect(geometry).toContainEqual(['Tuất', 4, 3]);
    expect(geometry).toContainEqual(['Dần', 1, 4]);
    expect(geometry).toContainEqual(['Sửu', 2, 4]);
    expect(geometry).toContainEqual(['Tý', 3, 4]);
    expect(geometry).toContainEqual(['Hợi', 4, 4]);

    const denseBranch = await page.locator('.traditional-palace').evaluateAll(cells => cells
      .map(cell => ({ branch: cell.getAttribute('data-branch') ?? '', count: cell.querySelectorAll('.minor-star').length }))
      .sort((a, b) => b.count - a.count)[0]?.branch);
    expect(denseBranch).toBeTruthy();
    await page.getByRole('button', { name: 'Kích thước tự nhiên' }).click();
    await page.locator(`[data-branch="${denseBranch}"]`).screenshot({ path: testInfo.outputPath(`ziwei-${school}-dense-palace.png`), animations: 'disabled' });
    await page.getByRole('button', { name: 'Vừa màn hình' }).click();

    for (const cell of await page.locator('.traditional-palace').all()) {
      await expect(cell.locator('.text-palace')).toHaveCount(1);
      await expect(cell.locator('.text-major')).not.toHaveCount(0);
      await expect(cell.locator('.minor-star').filter({ hasText: /,/ })).toHaveCount(0);
      const left = await cell.locator('.minor-star[text-anchor="start"]').allTextContents();
      const right = await cell.locator('.minor-star[text-anchor="end"]').allTextContents();
      expect(new Set([...left, ...right]).size).toBe(left.length + right.length);
      await expect(cell).not.toContainText('MỆNH · MỆNH');
      expect(await cell.locator('.minor-star[aria-hidden="true"]').count()).toBe(0);
    }
    await expect(page.locator('.traditional-chart .boundary-marker')).toHaveCount(2);

    const fullCount = await page.locator('.traditional-palace .minor-star').count();
    await openWorkspaceOptions(page);
    await page.getByLabel('Sao Lưu niên').uncheck();
    const withoutAnnualCount = await page.locator('.traditional-palace .minor-star').count();
    expect(withoutAnnualCount).toBeLessThanOrEqual(fullCount);
    await page.getByLabel('Sao Lưu niên').check();
    await page.getByLabel('Tứ Hóa', { exact: true }).uncheck();
    expect(await page.locator('.traditional-palace [data-star-identity*="mutagen"]').count()).toBe(0);
    await page.getByLabel('Tứ Hóa', { exact: true }).check();
    await expect(page.getByLabel('Phi Hóa', { exact: true })).not.toBeChecked();
    await page.getByLabel('Phi Hóa', { exact: true }).check();

    for (const [key, layer] of [['natal', 'Bản mệnh'], ['major', 'Đại Vận'], ['annual', 'Lưu Niên'], ['small', 'Tiểu Hạn'], ['month', 'Lưu Nguyệt']] as const) {
      const control = page.getByRole('button', { name: layer, exact: true });
      if (await control.isEnabled()) {
        await control.click();
        await expect(control).toHaveAttribute('aria-pressed', 'true');
        await page.locator('.traditional-chart').screenshot({ path: testInfo.outputPath(`ziwei-${school}-layer-${key}.png`), animations: 'disabled' });
      }
    }
    await page.getByRole('button', { name: 'Lưu Niên', exact: true }).click();
    await expect(page.locator('.traditional-palace.temporal-focus')).not.toHaveCount(0);
    await page.getByRole('button', { name: 'Tổng quan', exact: true }).click();
    await page.getByRole('button', { name: 'Đọc từng cung', exact: true }).click();
    await expect(page.locator('.reading-list button')).toHaveCount(12);
    await page.getByRole('button', { name: 'Tổng quan', exact: true }).click();
    await expect(page.locator('.traditional-palace')).toHaveCount(12);

    const fontStatus = await page.evaluate(async () => {
      await document.fonts.ready;
      return {
        vietnamese: document.fonts.check('400 14px "Be Vietnam Pro"', 'Mệnh Thân Tử Vi Ất Đinh Quý'),
        han: document.fonts.check('400 14px "Noto Serif TC"', '子丑寅卯辰巳午未申酉戌亥'),
        family: getComputedStyle(document.querySelector('.traditional-chart text')!).fontFamily,
      };
    });
    expect(fontStatus.vietnamese).toBe(true);
    expect(fontStatus.han).toBe(true);
    expect(fontStatus.family).toContain('Be Vietnam Pro');

    for (const appearance of ['dark', 'light'] as const) {
      await selectTheme(page, appearance);
      if (appearance === 'dark') {
        await page.getByRole('button', { name: 'Hồ sơ', exact: true }).click();
        await page.getByRole('button', { name: 'Đóng hồ sơ' }).click();
      }
      await page.screenshot({ path: testInfo.outputPath(`ziwei-${school}-${appearance}-chart.png`), fullPage: false, animations: 'disabled' });
    }

    const exportProjection = page.evaluate(() => new Promise<{ stars: string | null; phiCount: string | null }>((resolve) => {
      const observer = new MutationObserver(() => {
        const chart = document.querySelector<SVGSVGElement>('.traditional-chart-export .traditional-chart');
        if (!chart || Number(chart.dataset.expectedStars) <= 0) return;
        observer.disconnect();
        resolve({ stars: chart.getAttribute('data-projected-star-identities'), phiCount: chart.getAttribute('data-phi-count') });
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }));
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'PNG' }).click();
    const interactiveChart = page.locator('.chart-workspace .traditional-chart-viewport .traditional-chart');
    const projection = await exportProjection;
    expect(projection.stars).toBe(await interactiveChart.getAttribute('data-projected-star-identities'));
    expect(Number(projection.phiCount)).toBeGreaterThan(0);
    const png = await download;
    await png.saveAs(testInfo.outputPath(`ziwei-${school}-export.png`));
    expect(await png.path()).toBeTruthy();
  }
});

test('mobile chart keeps every star available and opens readable palace details', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await generate(page, 'nam-phai');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(await page.locator('.traditional-chart-viewport').evaluate(node => node.scrollHeight <= node.clientHeight + 1)).toBe(true);
  // Lá số rộng hơn màn hình điện thoại để chữ đủ lớn, kéo ngang để đọc.
  expect(await page.locator('.traditional-chart-viewport').evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
  expect(await page.locator('.traditional-palace').first().evaluate(node => node.getBoundingClientRect().width)).toBeGreaterThanOrEqual(90);
  const starVisibility = await page.locator('.traditional-palace .minor-star').evaluateAll(stars => stars.every(star => getComputedStyle(star).visibility === 'visible' && star.getAttribute('aria-hidden') !== 'true'));
  expect(starVisibility).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('ziwei-mobile-overview.png'), fullPage: false, animations: 'disabled' });
  await page.locator('.traditional-palace').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('.dialog-content .palace-sub')).toBeVisible();
  await expect(page.locator('.dialog-content .detail-label', { hasText: 'CÁT TINH' })).toBeVisible();
  await expect(page.locator('.dialog-content .detail-label', { hasText: 'SAO CÒN LẠI' })).toBeVisible();
  await page.getByRole('dialog', { name: /Chi tiết cung/ }).screenshot({ path: testInfo.outputPath('ziwei-mobile-detail.png'), animations: 'disabled' });
});
