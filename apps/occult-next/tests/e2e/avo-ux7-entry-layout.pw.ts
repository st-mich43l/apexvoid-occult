import { expect, test } from '@playwright/test';

for (const width of [2560, 1920, 1440]) {
  test(`page content lines up with the header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1300 });
    const left = (selector: string) => page.locator(selector).first().evaluate(node => Math.round(node.getBoundingClientRect().left));
    for (const path of ['/', '/tu-vi', '/bat-tu', '/kinh-dich']) {
      await page.goto(path);
      const brand = await left('.app-header .brand');
      expect(await left('main h1'), path).toBe(brand);
      expect(await left('.app-footer *'), path).toBe(brand);
    }
  });
}

test('the entry compass follows the chosen birth hour', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ['/tu-vi', '/bat-tu']) {
    await page.goto(path);
    const hour = page.getByLabel('Giờ sinh');
    await expect(hour).toBeEnabled();
    await hour.selectOption({ index: 0 });
    await expect(page.locator('.entry-art')).toContainText('Giờ Tý, từ 23 đến 1 giờ');
    await hour.selectOption({ index: 5 });
    await expect(page.locator('.entry-art')).toContainText('Giờ Tỵ, từ 9 đến 11 giờ');
    await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
    await expect(page.locator('.entry-art')).toHaveCount(0);
  }
});
