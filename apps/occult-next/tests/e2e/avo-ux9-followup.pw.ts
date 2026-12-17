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
}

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
