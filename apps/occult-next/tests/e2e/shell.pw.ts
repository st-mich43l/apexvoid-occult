import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { selectTheme, themeChoice } from './helpers/theme';

const nav = (page: Page) => page.getByRole('navigation', { name: 'Điều hướng chính' });
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const theme = (page: Page) => page.getByRole('group', { name: 'Giao diện', exact: true });
async function violations(page: Page) {
  const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return report.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}
async function generate(page: Page) {
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.locator('.traditional-palace')).toHaveCount(12);
}

for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920, 2560]) {
  test(`responsive shell at ${width}px in both appearances`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 768 ? 780 : 900 });
    for (const appearance of ['dark', 'light'] as const) {
      for (const path of ['/', '/tu-vi', '/kinh-dich']) {
        await page.goto(path);
        await selectTheme(page, appearance);
        if (path === '/tu-vi') await generate(page);
        expect(await noOverflow(page), `${path} overflows in ${appearance}`).toBe(true);
        const tablet = width >= 768 && width < 1024;
        await expect(nav(page)).toHaveCount(tablet ? 0 : 1);
        await expect(page.getByRole('button', { name: 'Mở điều hướng' })).toBeVisible({ visible: tablet });
        await expect(theme(page)).toBeVisible();
      }
    }
  });
}

test('system appearance follows the OS in every layout', async ({ page }) => {
  for (const width of [390, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/kinh-dich');
    await expect(themeChoice(page, 'system')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  }
});

test('desktop navigation marks the current route and respects history', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const current = nav(page).locator('[aria-current="page"]');
  await expect(current).toHaveText('Trang chủ');
  await nav(page).getByRole('link', { name: 'Tử Vi' }).click();
  await expect(current).toHaveText('Tử Vi');
  await nav(page).getByRole('link', { name: 'Kinh Dịch' }).click();
  await expect(current).toHaveText('Kinh Dịch');
  await page.goBack();
  await expect(current).toHaveText('Tử Vi');
  await page.goForward();
  await expect(current).toHaveText('Kinh Dịch');
  await page.reload();
  await expect(current).toHaveText('Kinh Dịch');
});

test('native Bát Tự uses internal navigation and legacy fallback is separate', async ({ page }) => {
  await page.goto('/');
  for (const [name, href] of [['Bát Tự', '/bat-tu']] as const) {
    const link = nav(page).getByRole('link', { name });
    await expect(link).toHaveAttribute('href', href);
    await expect(link).not.toHaveAttribute('rel', 'external');
  }
  await page.goto('/tu-vi');
  await expect(page.locator('.full-version')).toHaveAttribute('href', '/legacy/tu-vi');
  await expect(page.locator('.full-version')).toHaveAttribute('rel', 'external');
});

test('a generated chart survives leaving the workspace and coming back', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/tu-vi');
  await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
  await page.getByLabel('Trường phái').selectOption('trung-chau');
  await generate(page);
  await page.locator('.traditional-palace').nth(3).click();
  const selected = await page.locator('.traditional-palace[aria-pressed="true"]').getAttribute('data-palace-index');
  await page.getByRole('button', { name: 'Đóng', exact: true }).click();
  await nav(page).getByRole('link', { name: 'Trang chủ' }).click();
  await nav(page).getByRole('link', { name: 'Tử Vi' }).click();
  await expect(page.locator('.traditional-metadata')).toContainText('Trung Châu');
  await expect(page.locator('.traditional-palace[aria-pressed="true"]')).toHaveAttribute('data-palace-index', selected!);
  // Memory only: nothing about the birth profile is persisted.
  expect(await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((k) => !k.startsWith('occult-next.theme') && !k.startsWith('sveltekit:')))).toEqual([]);
  await page.reload();
  await expect(page.locator('.traditional-palace')).toHaveCount(0);
});

test('palace detail opens as an overlay without shrinking the chart viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/tu-vi');
  await generate(page);
  const viewport = page.locator('.traditional-chart-viewport');
  // Trang cuộn được, nên so theo tọa độ tài liệu thay vì cửa sổ.
  const box = () => viewport.evaluate(node => { const r = node.getBoundingClientRect(); return [r.x + scrollX, r.y + scrollY, r.width, r.height].map(Math.round); });
  const before = await box();
  await page.locator('.traditional-palace').first().click();
  await expect(page.getByRole('dialog', { name: /Chi tiết cung/ })).toBeVisible();
  expect(await box()).toEqual(before);
  await expect(page.locator('.traditional-palace')).toHaveCount(12);
  await page.getByRole('button', { name: 'Đóng', exact: true }).click();
  await expect(viewport).toBeVisible();
});

test('tablet drawer traps focus, restores it and closes on navigation', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Mở điều hướng' });
  const dialog = page.getByRole('dialog', { name: 'Điều hướng' });
  await trigger.click();
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 9; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[role=dialog]')))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole('link', { name: 'Kinh Dịch' }).click();
  await expect(page).toHaveURL(/\/kinh-dich$/);
  await expect(dialog).toBeHidden();
  await trigger.click();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(dialog).toBeHidden();
  await expect(nav(page)).toHaveCount(1);
});

test('mobile navigation is touch sized and covers neither content nor dialogs', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/tu-vi');
  await generate(page);
  const bar = page.locator('.mobile-nav');
  for (const link of await bar.getByRole('link').all()) {
    const box = (await link.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(48);
    expect(box.width).toBeGreaterThanOrEqual(48);
  }
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('.app-footer')).toBeHidden();
  expect((await bar.boundingBox())!.y).toBeGreaterThanOrEqual(0);
  await page.locator('.traditional-palace').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const covered = await page.evaluate(() => Boolean(document.elementFromPoint(innerWidth / 2, innerHeight - 20)?.closest('.mobile-nav')));
  expect(covered).toBe(false);
});

test('reflow at 200% zoom keeps controls reachable', async ({ page }) => {
  // 1280px at 200% is a 640 CSS px viewport.
  await page.setViewportSize({ width: 640, height: 360 });
  await page.goto('/tu-vi');
  await generate(page);
  expect(await noOverflow(page)).toBe(true);
  await page.getByRole('button', { name: 'PNG' }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: 'PNG' })).toBeInViewport();
});

test('route transitions are skipped when reduced motion is requested', async ({ page }) => {
  await page.addInitScript(() => {
    const original = document.startViewTransition?.bind(document);
    if (!original) return;
    (window as unknown as { transitions: number }).transitions = 0;
    document.startViewTransition = ((callback: ViewTransitionUpdateCallback) => {
      (window as unknown as { transitions: number }).transitions++;
      return original(callback);
    }) as typeof document.startViewTransition;
  });
  const count = () => page.evaluate(() => (window as unknown as { transitions?: number }).transitions ?? null);
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [motion, expected] of [['no-preference', 1], ['reduce', 0]] as const) {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto('/');
    await nav(page).getByRole('link', { name: 'Kinh Dịch' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Kinh Dịch');
    const seen = await count();
    if (seen !== null) expect(seen).toBe(expected);
  }
});

test('unknown client routes render the not-found page', async ({ page }) => {
  await page.goto('/khong-co-trang-nay');
  await expect(page.getByRole('heading', { level: 1, name: 'Không tìm thấy trang' })).toBeVisible();
  for (const appearance of ['light', 'dark']) {
    await selectTheme(page, appearance);
    expect(await violations(page)).toEqual([]);
  }
});

for (const width of [390, 820, 1440]) {
  for (const path of ['/', '/kinh-dich', '/tu-vi']) {
    test(`shell passes axe after every appearance switch: ${path} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      for (const appearance of ['light', 'dark', 'light', 'dark'] as const) {
        await selectTheme(page, appearance);
        expect(await violations(page), `${path} at ${width}px after switching to ${appearance}`).toEqual([]);
      }
    });
  }
}

for (const appearance of ['light', 'dark'] as const) {
  test(`navigation drawer closes on Escape and passes axe in ${appearance}`, async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 900 });
    await page.goto('/');
    await selectTheme(page, appearance);
    const trigger = page.getByRole('button', { name: 'Mở điều hướng' });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Điều hướng' });
    await expect(dialog).toBeVisible();
    expect(await violations(page), `drawer in ${appearance}`).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test('chart fonts are fetched before the first chart is requested', async ({ page }) => {
  await page.goto('/tu-vi');
  await expect.poll(() => page.evaluate(() => [...document.fonts].some((f) => f.family.includes('Noto Serif TC') && f.status === 'loaded'))).toBe(true);
});
