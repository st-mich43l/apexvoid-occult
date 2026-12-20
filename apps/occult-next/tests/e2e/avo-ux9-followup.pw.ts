import { expect, test, type Page } from '@playwright/test';
import { selectTheme, themeChoice } from './helpers/theme';

async function generate(page: Page) {
  await page.goto('/tu-vi');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.traditional-palace')).toHaveCount(12);
}

test('theme is a three-way icon switch that follows the choice and survives a reload', async ({ page }) => {
  await page.goto('/tu-vi');
  const group = page.getByRole('group', { name: 'Giao diện', exact: true });
  await expect(group.getByRole('button')).toHaveCount(3);
  await expect(page.getByRole('combobox', { name: 'Giao diện', exact: true })).toHaveCount(0);
  await expect(themeChoice(page, 'system')).toHaveAttribute('aria-pressed', 'true');
  await selectTheme(page, 'light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(themeChoice(page, 'dark')).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(themeChoice(page, 'light')).toHaveAttribute('aria-pressed', 'true');
  await selectTheme(page, 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('centre text carries no stroke, so Vietnamese glyphs are not overpainted in any engine', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await generate(page);
  const result = await page.evaluate(() => {
    const texts = [...document.querySelectorAll<SVGTextElement>('.traditional-metadata text')];
    const halos = [...document.querySelectorAll<SVGTextElement>('.metadata-halo text')];
    return {
      count: texts.length,
      halos: halos.length,
      stroked: texts.filter(node => getComputedStyle(node).stroke !== 'none' || getComputedStyle(node).paintOrder.startsWith('stroke')).length,
      haloHidden: document.querySelector('.metadata-halo')!.getAttribute('aria-hidden'),
      haloStroke: getComputedStyle(halos[0]!).strokeWidth,
    };
  });
  expect(result.count).toBeGreaterThan(0);
  expect(result.halos).toBe(result.count);
  expect(result.stroked).toBe(0);
  expect(result.haloHidden).toBe('true');
  expect(result.haloStroke).toBe('10px');
});

for (const width of [360, 390, 430]) {
  test(`the phone chart fits the screen without sideways scrolling at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await generate(page);
    expect(await page.locator('.traditional-chart-viewport').evaluate(region => region.scrollWidth <= region.clientWidth + 1)).toBe(true);
  });

  test(`the phone chart is stretched taller so its text is larger at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await generate(page);
    const metrics = await page.evaluate(() => {
      const svg = document.querySelector<SVGSVGElement>('.traditional-chart')!;
      const box = svg.getBoundingClientRect();
      const scale = box.width / Number(svg.dataset.intrinsicWidth);
      return {
        aspect: Number(svg.dataset.intrinsicWidth) / Number(svg.dataset.intrinsicHeight),
        minorPx: Number.parseFloat(getComputedStyle(document.querySelector('.traditional-palace .minor-star')!).fontSize) * scale,
        pageFits: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      };
    });
    expect(metrics.aspect).toBeLessThan(0.75);
    expect(metrics.minorPx).toBeGreaterThanOrEqual(5.8);
    expect(metrics.pageFits).toBe(true);
  });
}

test('the desktop chart keeps the full-width layout', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await generate(page);
  const aspect = await page.locator('.traditional-chart').evaluate(svg => Number((svg as SVGSVGElement).dataset.intrinsicWidth) / Number((svg as SVGSVGElement).dataset.intrinsicHeight));
  expect(aspect).toBeGreaterThan(0.8);
});

for (const width of [390, 1440]) {
  test(`the header shows the logo beside the wordmark at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const brand = page.getByRole('link', { name: 'ApexVoid Occult — Trang chủ' });
    await expect(brand.locator('svg.brand-logo')).toBeVisible();
    await expect(brand).toContainText('Apexvoid');
  });
}

test('the home page keeps a screen-reader heading but no visible lead texts', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Biết giờ sinh');
  await expect(page.locator('.hero-lead, .ring-list span')).toHaveCount(0);
  await expect(page.getByText('Vòng ngoài, 12 địa chi')).toHaveCount(0);
  await expect(page.getByText('ô được tô trên vòng ngoài')).toHaveCount(0);
});

for (const [hours, minutes, branch, range] of [
  [15, 42, 'Thân', '15–17'],
  [12, 0, 'Ngọ', '11–13'],
  [23, 30, 'Tý', '23–1'],
  [0, 30, 'Tý', '23–1'],
  [1, 0, 'Sửu', '1–3'],
] as const) {
  test(`the home compass marks ${hours}:${String(minutes).padStart(2, '0')} as giờ ${branch} without a visible range`, async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 11, 17, hours, minutes) });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const compass = page.getByRole('img', { name: /La bàn ba vòng/ });
    await expect(compass).toHaveAccessibleName(new RegExp(`giờ ${branch}, ${range} giờ`));
    await expect(compass.locator('[data-active-hour]')).toHaveAttribute('data-active-hour', branch);
    await expect(compass.locator('.slot-range, .needle')).toHaveCount(0);
    await expect(compass.getByText(/\d+–\d+/)).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
  });
}

test('the home compass follows the clock into the next giờ', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 17, 16, 59) });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const compass = page.getByRole('img', { name: /La bàn ba vòng/ });
  const sector = compass.locator('[data-active-hour]');
  await expect(sector).toHaveAttribute('data-active-hour', 'Thân');
  await expect(sector).toHaveAttribute('transform', 'rotate(420 320 320)');
  await page.clock.runFor(2 * 60_000);
  await expect(sector).toHaveAttribute('data-active-hour', 'Dậu');
  await expect(sector).toHaveAttribute('transform', 'rotate(450 320 320)');
  await expect(compass).toHaveAccessibleName(/giờ Dậu, 17–19 giờ/);
  await page.clock.setFixedTime(new Date(2026, 11, 17, 23, 59, 50));
  await page.clock.runFor(30_000);
  await expect(sector).toHaveAttribute('data-active-hour', 'Tý');
  await page.clock.setFixedTime(new Date(2026, 11, 18, 0, 0, 20));
  await page.clock.runFor(30_000);
  await expect(sector).toHaveAttribute('data-active-hour', 'Tý');
  await expect(compass).toHaveAccessibleName(/giờ Tý, 23–1 giờ/);
});

test('the entry compass keeps following the chosen birth hour and names no range', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tu-vi');
  await expect(page.locator('.slot-range')).toHaveCount(0);
});
