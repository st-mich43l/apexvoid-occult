import { expect, test } from '@playwright/test';

async function generate(page: import('@playwright/test').Page, school: 'nam-phai' | 'trung-chau') {
  await page.goto('/tu-vi');
  await page.getByLabel('Trường phái').selectOption(school);
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.chart-grid .palace')).toHaveCount(12);
}

test('traditional palace anatomy, two schools, temporal filters, font glyphs and PNG projection', async ({ page }, testInfo) => {
  for (const school of ['nam-phai', 'trung-chau'] as const) {
    await generate(page, school);
    await expect(page.locator('.chart-center')).toContainText(school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu');
    const chartRegion = page.locator('.chart-viewport');
    expect(await chartRegion.evaluate(node => node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1)).toBe(true);

    const geometry = await page.locator('.palace').evaluateAll(cells => cells.map(cell => [cell.getAttribute('data-branch'), cell.style.gridColumn, cell.style.gridRow]));
    expect(geometry).toHaveLength(12);
    expect(new Set(geometry.map(row => row[0])).size).toBe(12);
    expect(geometry).toContainEqual(['Tỵ', '1', '1']);
    expect(geometry).toContainEqual(['Ngọ', '2', '1']);
    expect(geometry).toContainEqual(['Mùi', '3', '1']);
    expect(geometry).toContainEqual(['Thân', '4', '1']);
    expect(geometry).toContainEqual(['Thìn', '1', '2']);
    expect(geometry).toContainEqual(['Dậu', '4', '2']);
    expect(geometry).toContainEqual(['Mão', '1', '3']);
    expect(geometry).toContainEqual(['Tuất', '4', '3']);
    expect(geometry).toContainEqual(['Dần', '1', '4']);
    expect(geometry).toContainEqual(['Sửu', '2', '4']);
    expect(geometry).toContainEqual(['Tý', '3', '4']);
    expect(geometry).toContainEqual(['Hợi', '4', '4']);

    const denseBranch = await page.locator('.palace').evaluateAll(cells => cells
      .map(cell => ({ branch: cell.getAttribute('data-branch') ?? '', count: cell.querySelectorAll('.minor-star').length }))
      .sort((a, b) => b.count - a.count)[0]?.branch);
    expect(denseBranch).toBeTruthy();
    await page.getByRole('button', { name: 'Kích thước tự nhiên' }).click();
    await page.locator(`[data-branch="${denseBranch}"]`).screenshot({ path: testInfo.outputPath(`ziwei-${school}-dense-palace.png`), animations: 'disabled' });
    await page.getByRole('button', { name: 'Vừa màn hình' }).click();

    for (const cell of await page.locator('.palace').all()) {
      await expect(cell.locator('.palace-head .palace-name')).toHaveCount(1);
      await expect(cell.locator('.major-stars')).toHaveCount(1);
      const minorColumns = await cell.locator('.palace-minor-stars').evaluate(node => getComputedStyle(node).gridTemplateColumns.split(' ').length);
      expect(minorColumns).toBe(2);
      await expect(cell.locator('.minor-star').filter({ hasText: /,/ })).toHaveCount(0);
      const left = await cell.locator('.benefic-stars .minor-star').allTextContents();
      const right = await cell.locator('.malefic-stars .minor-star').allTextContents();
      expect(new Set([...left, ...right]).size).toBe(left.length + right.length);
      await expect(cell).not.toContainText('MỆNH · MỆNH');
      await expect(cell.locator('.major-stars')).toHaveCSS('text-align', 'center');
      const hiddenStars = await cell.locator('.minor-star.star-overflowed').count();
      if (hiddenStars) {
        await expect(cell.locator('.palace-density-summary')).toContainText(new RegExp(`^${hiddenStars} sao còn lại`));
      } else {
        await expect(cell.locator('.palace-density-summary')).toHaveCount(0);
      }
    }
    await expect(page.locator('.void-marker-overlay .void-marker title')).toHaveCount(2);

    const fullCount = await page.locator('.palace .minor-star').count();
    await page.locator('.workspace-options > summary').click();
    await page.getByLabel('Sao Lưu niên').uncheck();
    const withoutAnnualCount = await page.locator('.palace .minor-star').count();
    expect(withoutAnnualCount).toBeLessThanOrEqual(fullCount);
    await page.getByLabel('Sao Lưu niên').check();
    await page.getByLabel('Tứ Hóa', { exact: true }).uncheck();
    expect(await page.locator('.palace .star-mutagen').count()).toBe(0);
    await page.getByLabel('Tứ Hóa', { exact: true }).check();

    for (const [key, layer] of [['natal', 'Bản mệnh'], ['major', 'Đại Vận'], ['annual', 'Lưu Niên'], ['small', 'Tiểu Hạn'], ['month', 'Lưu Nguyệt']] as const) {
      const control = page.getByRole('button', { name: layer, exact: true });
      if (await control.isEnabled()) {
        await control.click();
        await expect(control).toHaveAttribute('aria-pressed', 'true');
        await page.locator('.chart-grid').screenshot({ path: testInfo.outputPath(`ziwei-${school}-layer-${key}.png`), animations: 'disabled' });
      }
    }
    await page.getByRole('button', { name: 'Lưu Niên', exact: true }).click();
    await expect(page.locator('.palace.temporal-focus')).not.toHaveCount(0);
    await page.getByRole('button', { name: 'Tổng quan', exact: true }).click();
    await page.getByRole('button', { name: 'Đọc từng cung', exact: true }).click();
    await expect(page.locator('.reading-list button')).toHaveCount(12);
    await page.getByRole('button', { name: 'Tổng quan', exact: true }).click();

    const fontStatus = await page.evaluate(async () => {
      await document.fonts.ready;
      return {
        vietnamese: document.fonts.check('700 16px "Be Vietnam Pro"', 'Mệnh Thân Tử Vi'),
        han: document.fonts.check('400 14px "Noto Serif TC"', '子丑寅卯辰巳午未申酉戌亥'),
        family: getComputedStyle(document.querySelector('.palace-name')!).fontFamily,
      };
    });
    expect(fontStatus.vietnamese).toBe(true);
    expect(fontStatus.han).toBe(true);
    expect(fontStatus.family).toContain('Be Vietnam Pro');

    for (const appearance of ['dark', 'light'] as const) {
      await page.getByLabel('Giao diện', { exact: true }).selectOption(appearance);
      if (appearance === 'dark') {
        await page.getByRole('button', { name: 'Hồ sơ', exact: true }).click();
        await page.getByRole('button', { name: 'Đóng hồ sơ' }).click();
      }
      await page.screenshot({ path: testInfo.outputPath(`ziwei-${school}-${appearance}-chart.png`), fullPage: false, animations: 'disabled' });
    }

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'PNG' }).click();
    const interactiveStars = await page.locator('.chart-grid:not(.export-chart) .palace').evaluateAll(cells => cells.map(cell =>
      [...cell.querySelectorAll('.major-star, .minor-star')].map(star => star.textContent?.replace(/\s+/g, ' ').trim()),
    ));
    const exportTextHandle = await page.waitForFunction(() => {
      const cells = [...document.querySelectorAll<HTMLElement>('.export-palace')];
      return cells.length === 12 ? cells.map(cell => [...cell.querySelectorAll('.major-star, .minor-star')].map(star => star.textContent?.replace(/\s+/g, ' ').trim())) : false;
    });
    expect(await exportTextHandle.jsonValue()).toEqual(interactiveStars);
    expect(await page.locator('.export-palace .phi-flow').count()).toBeGreaterThan(0);
    const png = await download;
    await png.saveAs(testInfo.outputPath(`ziwei-${school}-export.png`));
    expect(await png.path()).toBeTruthy();
  }
});

test('mobile chart keeps every star available and opens readable palace details', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await generate(page, 'nam-phai');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(await page.locator('.chart-viewport').evaluate(node => node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1)).toBe(true);
  expect(await page.locator('.palace').first().evaluate(node => node.getBoundingClientRect().width)).toBeGreaterThanOrEqual(90);
  const starVisibility = await page.locator('.palace .minor-star').evaluateAll(stars => stars.every(star => getComputedStyle(star).visibility === 'visible' && star.getAttribute('aria-hidden') !== 'true'));
  expect(starVisibility).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('ziwei-mobile-overview.png'), fullPage: false, animations: 'disabled' });
  await page.locator('.palace').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('.dialog-content .palace-sub')).toBeVisible();
  await expect(page.locator('.dialog-content .detail-label', { hasText: 'CÁT TINH' })).toBeVisible();
  await expect(page.locator('.dialog-content .detail-label', { hasText: 'SAO CÒN LẠI' })).toBeVisible();
  await page.getByRole('dialog', { name: /Chi tiết cung/ }).screenshot({ path: testInfo.outputPath('ziwei-mobile-detail.png'), animations: 'disabled' });
});
