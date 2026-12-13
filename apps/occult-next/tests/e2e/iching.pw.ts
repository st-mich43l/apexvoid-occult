import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const articles = [
  ['luc-hao-co-ban', 'Lục Hào Căn Bản', 'Cách Gieo Quẻ'],
  ['luc-hao-nang-cao', 'Lục Hào Nâng Cao', 'Hào động'],
  ['luc-hao-dai-thanh', 'Lục Hào Đại Thành', 'Dụng Thần Lưỡng Hiện']
] as const;
for (const [slug,title,section] of articles) {
  test(`prerenders and navigates ${title}`, async ({ page, request }) => {
    const response = await request.get(`/kinh-dich/${slug}`); const html = await response.text();
    expect(response.ok()).toBe(true); expect(html).toContain(section); expect(html).toContain('_app/immutable/'); expect(html).not.toContain('/legacy/assets/');
    await page.goto(`/kinh-dich/${slug}`); await expect(page.getByRole('heading',{level:1,name:title})).toBeVisible();
    const contents = page.getByRole('navigation',{name:'Mục lục bài viết'}); const target = contents.getByRole('link').last(); const href = await target.getAttribute('href'); await target.click(); await expect(page).toHaveURL(new RegExp(`${href}$`));
    await page.reload(); await expect(page).toHaveURL(new RegExp(`${href}$`));
  });
}
test('searches Vietnamese accents and Chinese, saves a bookmark and reading preferences', async ({page}) => {
  await page.goto('/kinh-dich'); await page.getByLabel('Từ khóa tiếng Việt hoặc chữ Hán').fill('dung than'); await page.getByRole('button',{name:'Tìm kiếm'}).click(); await expect(page.getByText(/kết quả/)).toBeVisible(); await expect(page.getByRole('link',{name:/Dụng Thần/}).first()).toBeVisible();
  await page.getByLabel('Từ khóa tiếng Việt hoặc chữ Hán').fill('用神'); await page.getByRole('button',{name:'Tìm kiếm'}).click(); await expect(page.getByRole('link',{name:/Dụng Thần/}).first()).toBeVisible();
  await page.goto('/kinh-dich/luc-hao-co-ban'); await page.getByRole('button',{name:'Lưu bài'}).click(); await page.getByRole('button',{name:'Chữ thường'}).click(); await page.getByRole('button',{name:'Chế độ tập trung'}).click(); await page.reload(); await expect(page.getByRole('button',{name:'Đã lưu bài'})).toHaveAttribute('aria-pressed','true'); await expect(page.getByRole('button',{name:'Chữ lớn'})).toHaveAttribute('aria-pressed','true'); await expect(page.getByRole('button',{name:'Chế độ tập trung'})).toHaveAttribute('aria-pressed','true');
  await page.goto('/kinh-dich'); await expect(page.getByRole('link',{name:/Lục Hào Căn Bản · Đã lưu/})).toBeVisible();
});

test('resumes only on request and respects an explicit fragment', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('occult.iching.reading.v1', JSON.stringify({bookmarks:[], progress:{basic:'luc-than-3'}, large:false, focus:false})));
  await page.goto('/kinh-dich/luc-hao-co-ban#ngu-hanh-sinh-khac-2'); await expect(page).toHaveURL(/#ngu-hanh-sinh-khac-2$/); await expect(page.getByText('Bạn đã đọc đến')).toHaveCount(0);
  await page.goto('/kinh-dich/luc-hao-co-ban'); await expect(page.getByText('Bạn đã đọc đến')).toBeVisible(); await page.getByRole('link',{name:'tiếp tục phần trước'}).click(); await expect(page).toHaveURL(/#luc-than-3$/);
});

test('diagrams have distinct marker ids and accessible titles', async ({page}) => {
  await page.goto('/kinh-dich/luc-hao-co-ban'); const diagrams=page.locator('.iching-reader svg[role="img"]'); await expect(diagrams).toHaveCount(2); await expect(diagrams.first()).toHaveAttribute('aria-label','Vòng Ngũ Hành sinh khắc'); await expect(diagrams.last()).toHaveAttribute('aria-label','Vòng Lục Thân sinh khắc');
  const ids=await page.locator('.iching-reader svg marker').evaluateAll(nodes => nodes.map(node => node.id)); expect(new Set(ids).size).toBe(ids.length);
});

test('all articles reflow at required widths in both appearances', async ({page,browserName}) => {
  test.skip(browserName !== 'chromium','responsive matrix uses Chromium'); test.setTimeout(180000);
  for(const [slug] of articles) { await page.goto(`/kinh-dich/${slug}`); for(const width of [320,360,390,430,768,1024,1280,1440,1920,2560]) { await page.setViewportSize({width,height:900}); for(const theme of ['dark','light']) { await page.getByRole('combobox',{name:'Giao diện',exact:true}).selectOption(theme); expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),`${slug} ${width} ${theme}`).toBe(true); } } }
});

test('articles pass representative automated accessibility checks', async ({page,browserName}) => {
  test.skip(browserName !== 'chromium','representative axe matrix uses Chromium'); test.setTimeout(180000);
  for(const [slug] of articles) { for(const width of [390,1440]) { await page.setViewportSize({width,height:900}); await page.goto(`/kinh-dich/${slug}`); for(const theme of ['dark','light']) { await page.getByRole('combobox',{name:'Giao diện',exact:true}).selectOption(theme); const report = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze(); expect(report.violations,`${slug} ${width} ${theme}`).toEqual([]); } } }
});

test('mobile contents drawer supports focus and section navigation', async ({page}) => {
  await page.setViewportSize({width:390,height:844}); await page.goto('/kinh-dich/luc-hao-co-ban'); const open=page.getByRole('button',{name:'Mục lục',exact:true}); await open.click(); const dialog=page.getByRole('dialog',{name:'Mục lục'}); await expect(dialog).toBeVisible(); await page.keyboard.press('Escape'); await expect(dialog).toBeHidden(); await expect(open).toBeFocused(); await open.click(); await dialog.getByRole('link',{name:/Ngũ Hành sinh khắc/}).click(); await expect(page).toHaveURL(/#ngu-hanh-sinh-khac-2$/); await expect(dialog).toBeHidden();
});

test('switching articles restores the correct per-article reading state', async ({page}) => {
  await page.goto('/kinh-dich/luc-hao-co-ban'); await page.getByRole('button',{name:'Lưu bài'}).click(); await page.getByRole('navigation',{name:'Bài đọc tiếp theo'}).getByRole('link',{name:/Lục Hào Nâng Cao/}).click(); await expect(page.getByRole('heading',{level:1,name:'Lục Hào Nâng Cao'})).toBeVisible(); await expect(page.getByRole('button',{name:'Lưu bài'})).toBeVisible(); await page.getByRole('navigation',{name:'Bài đọc tiếp theo'}).getByRole('link',{name:/Lục Hào Căn Bản/}).click(); await expect(page.getByRole('button',{name:'Đã lưu bài'})).toBeVisible();
});

test('reference tables use the reading width on desktop and scroll locally on mobile', async ({page}) => {
  await page.setViewportSize({width:1440,height:900}); await page.goto('/kinh-dich/luc-hao-co-ban'); const table=page.locator('.iching-nguhanh .table-scroll').first(); await expect(table).toBeVisible(); expect(await table.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await page.setViewportSize({width:320,height:900}); expect(await table.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true); expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('bookmarks can be removed and article progress cleared', async ({page}) => {
  await page.goto('/kinh-dich/luc-hao-co-ban'); await page.getByRole('button',{name:'Lưu bài'}).click(); await page.getByRole('button',{name:'Đã lưu bài'}).click(); await expect(page.getByRole('button',{name:'Lưu bài'})).toBeVisible(); await page.getByRole('button',{name:'Xóa tiến độ'}).click(); const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('occult.iching.reading.v1') ?? '{}')); expect(state.bookmarks).not.toContain('basic'); expect(state.progress.basic).toBeUndefined();
});

test('article controls remain usable when local storage is unavailable', async ({page}) => {
  await page.addInitScript(() => { Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new Error('storage unavailable')}}); }); await page.goto('/kinh-dich/luc-hao-co-ban'); await page.getByRole('button',{name:'Lưu bài'}).click(); await expect(page.getByRole('button',{name:'Đã lưu bài'})).toBeVisible(); await page.getByRole('button',{name:'Chữ thường'}).click(); await expect(page.getByRole('button',{name:'Chữ lớn'})).toBeVisible();
});
