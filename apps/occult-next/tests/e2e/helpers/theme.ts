import { expect, type Page } from '@playwright/test';

export type Appearance = 'system' | 'dark' | 'light';
const names: Record<Appearance, string> = { system: 'Hệ thống', dark: 'Tối', light: 'Sáng' };

const choice = (page: Page, value: Appearance) => page.getByRole('group', { name: 'Giao diện', exact: true }).getByRole('button', { name: names[value], exact: true });

/** `force`: drawer đang mở che thanh đầu trang, nên gửi thẳng sự kiện click tới nút thay vì click bằng toạ độ. */
export async function selectTheme(page: Page, value: string, options: { force?: boolean } = {}) {
  const appearance = value as Appearance;
  if (options.force) await choice(page, appearance).dispatchEvent('click');
  else await choice(page, appearance).click();
  await expect(choice(page, appearance)).toHaveAttribute('aria-pressed', 'true');
}

export const themeChoice = choice;
