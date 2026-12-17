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
  test(`the phone chart is wider than the screen so chart text stays readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await generate(page);
    const metrics = await page.evaluate(() => {
      const region = document.querySelector<HTMLElement>('.traditional-chart-viewport')!;
      const svg = document.querySelector<SVGSVGElement>('.traditional-chart')!;
      const scale = svg.getBoundingClientRect().width / Number(svg.dataset.intrinsicWidth);
      const minor = document.querySelector('.traditional-palace .minor-star')!;
      return { scrolls: region.scrollWidth > region.clientWidth, minorPx: Number.parseFloat(getComputedStyle(minor).fontSize) * scale, pageFits: document.documentElement.scrollWidth <= document.documentElement.clientWidth };
    });
    expect(metrics.scrolls).toBe(true);
    expect(metrics.pageFits).toBe(true);
    expect(metrics.minorPx).toBeGreaterThanOrEqual(8.5);
    await expect(page.locator('.chart-pan-hint')).toBeVisible();
  });
}

test('the pan hint is phone-only', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await generate(page);
  await expect(page.locator('.chart-pan-hint')).toBeHidden();
});
