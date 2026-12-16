import type { Page } from '@playwright/test';

export async function openToolbarAction(page: Page, label: string) {
  const menu = page.locator('.toolbar-more');
  if (!await menu.evaluate((element: HTMLDetailsElement) => element.open)) {
    await menu.locator('summary').click();
  }
  await menu.getByRole('button', { name: label, exact: true }).click();
}

export async function openAnalysisDrawer(page: Page) {
  await openToolbarAction(page, 'Phân tích');
  const dialog = page.getByRole('dialog', { name: 'Phân tích lá số' });
  await dialog.waitFor({ state: 'visible' });
  return dialog;
}

export async function openWorkspaceOptions(page: Page) {
  const options = page.locator('.workspace-options');
  if (!await options.evaluate((element: HTMLDetailsElement) => element.open)) {
    await options.locator(':scope > summary').click();
  }
}

export async function openAssistantDrawer(page: Page) {
  await openToolbarAction(page, 'Luận giải AI');
  const dialog = page.getByRole('dialog', { name: 'Trợ lý Tử Vi' });
  await dialog.waitFor({ state: 'visible' });
  return dialog;
}
