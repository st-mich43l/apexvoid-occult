import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

test('real charts, school switch, inspector, themes and PNG export', async ({ page }, testInfo) => {
 await page.goto('/');
 await expect(page.getByRole('heading', {level:1})).toContainText('Khám phá bản mệnh');
 await page.getByRole('link',{name:'Lập lá số Tử Vi'}).click();
 await page.getByRole('button',{name:'Lập lá số'}).click();
 await expect(page.locator('.traditional-palace')).toHaveCount(12);
 await page.screenshot({path:testInfo.outputPath('desktop-chart.png'),fullPage:true,animations:'disabled'});
 await page.locator('.traditional-palace').first().click();
 await expect(page.getByRole('dialog', {name:/Chi tiết cung/}).locator('.inspector-content')).toBeVisible();
 await page.getByRole('button', {name:'Đóng',exact:true}).click();
 await page.getByRole('button',{name:'Hồ sơ',exact:true}).click();
 await page.getByLabel('Trường phái').selectOption('trung-chau');
 await page.getByRole('button',{name:'Cập nhật lá số'}).click();
 await expect(page.locator('.traditional-metadata')).toContainText('Trung Châu');
 await page.getByLabel('Giao diện', {exact:true}).selectOption('dark');
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.getByRole('button',{name:'Lập lá số'}).click();
 const downloadPromise=page.waitForEvent('download');
 await page.getByRole('button',{name:'PNG'}).click();
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toBe('la-so-tu-vi.png');
 const bytes = await readFile((await download.path())!);
 expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
 expect(bytes.readUInt32BE(16)).toBeGreaterThan(500);
 expect(bytes.readUInt32BE(20)).toBeGreaterThan(500);
 expect(bytes.length).toBeGreaterThan(10000);
 await page.getByLabel('Giao diện ảnh xuất').selectOption('light');
 const lightDownload = page.waitForEvent('download');
 await page.getByRole('button',{name:'PNG'}).click();
 const lightBytes = await readFile((await (await lightDownload).path())!);
 expect(lightBytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
 expect(lightBytes.length).toBeGreaterThan(10000);
});

test('mobile chart and inspector have no page overflow', async ({page}, testInfo) => {
 await page.setViewportSize({width:390,height:844});
 await page.goto('/tu-vi');
 await page.getByRole('button',{name:'Lập lá số'}).click();
 await expect(page.locator('.traditional-palace')).toHaveCount(12);
 const palace = page.locator('.traditional-palace').first();
 await palace.click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('mobile-inspector.png'),fullPage:true,animations:'disabled'});
 await page.getByRole('button',{name:'Đóng',exact:true}).click();
 await expect(palace).toBeFocused();
 await page.setViewportSize({width:1280,height:720});
 await page.getByRole('button',{name:'Đọc từng cung'}).click();
 await expect(page.locator('.reading-list button')).toHaveCount(12);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('homepage automated accessibility smoke', async ({page}) => {
 await page.goto('/');
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 expect(result.violations.map(v=>`${v.id}: ${v.description}`)).toEqual([]);
});

test('system appearance follows OS changes and handles storage errors', async ({page}) => {
 await page.emulateMedia({colorScheme:'light'});
 await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', {get(){throw new Error('disabled')}}); });
 await page.goto('/');
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.emulateMedia({colorScheme:'dark'});
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.getByRole('combobox',{name:'Giao diện',exact:true}).selectOption('light');
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

test('chart accessibility smoke', async ({page}) => {
 await page.goto('/tu-vi');
 await page.getByRole('button',{name:'Lập lá số'}).click();
 await expect(page.locator('.traditional-palace')).toHaveCount(12);
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 expect(result.violations.map(v=>`${v.id}: ${v.description}`)).toEqual([]);
});

test('exports from reading mode in either appearance and preserves chart state', async ({page}, testInfo) => {
 await page.goto('/tu-vi');
 await page.getByRole('button',{name:'Lập lá số'}).click();
 await expect(page.locator('.traditional-palace')).toHaveCount(12);
 await page.getByRole('button',{name:'Đọc từng cung'}).click();
 await expect(page.locator('.reading-list button')).toHaveCount(12);
 const brightness: number[] = [];
 for (const appearance of ['light','dark']) {
   await page.getByLabel('Giao diện ảnh xuất').selectOption(appearance);
   const next = page.waitForEvent('download');
   await page.getByRole('button',{name:'PNG'}).click();
   const download = await next;
   const bytes = await readFile((await download.path())!);
   expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
   expect(bytes.readUInt32BE(16)).toBeGreaterThan(800);
   expect(bytes.readUInt32BE(20)).toBeGreaterThan(800);
   const colors = await page.evaluate(async data => {
     const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
     const canvas=document.createElement('canvas'); canvas.width=img.naturalWidth; canvas.height=img.naturalHeight;
     const ctx=canvas.getContext('2d')!; ctx.drawImage(img,0,0); const p=ctx.getImageData(0,0,canvas.width,canvas.height).data; const seen=new Set();
     for(let i=0;i<p.length;i+=128) seen.add(`${p[i]},${p[i+1]},${p[i+2]}`);
     return { count: seen.size, background: p[0]! + p[1]! + p[2]! };
   }, bytes.toString('base64'));
   expect(colors.count).toBeGreaterThan(12);
   brightness.push(colors.background);
   await download.saveAs(testInfo.outputPath(`export-${appearance}.png`));
 }
 expect(brightness[0]!).toBeGreaterThan(brightness[1]! + 100);
 await page.getByRole('combobox',{name:'Giao diện',exact:true}).selectOption('light');
 await expect(page.locator('.reading-list button')).toHaveCount(12);
 await page.setViewportSize({width:390,height:844});
 await expect(page.locator('.reading-list button')).toHaveCount(12);
});

test('internal design showcase exercises dialog and semantic tokens', async ({page}, testInfo) => {
 await page.goto('/design-system');
 await expect(page.getByRole('heading',{name:'Design system'})).toBeVisible();
 await expect(page.getByText('Hóa Kỵ',{exact:true})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('design-showcase.png'),fullPage:true,animations:'disabled'});
 const trigger = page.getByRole('button',{name:'Mở đối thoại'});
 await trigger.click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.getByRole('dialog').getByRole('button',{name:'Đóng'})).toBeFocused();
 await page.keyboard.press('Tab');
 await expect.poll(() => page.evaluate(() => Boolean(document.activeElement?.closest('[role=dialog]')))).toBe(true);
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).not.toBeVisible();
 await expect(trigger).toBeFocused();
});

test('theme and selected palace survive changes, navigation and resizing', async ({page, context}) => {
 await page.goto('/tu-vi');
 await page.getByRole('button',{name:'Lập lá số'}).click();
 await expect(page.locator('.traditional-palace')).toHaveCount(12);
 const selected = page.locator('.traditional-palace[aria-pressed="true"]');
 const palaceIndex = await selected.getAttribute('data-palace-index');
 await page.getByRole('combobox',{name:'Giao diện',exact:true}).selectOption('light');
 await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content','#f6f3ed');
 await expect(selected).toHaveAttribute('data-palace-index', palaceIndex!);
 await page.setViewportSize({width:390,height:844});
 await expect(selected).toHaveAttribute('data-palace-index', palaceIndex!);
 const other=await context.newPage(); await other.goto('/');
 await other.getByRole('combobox',{name:'Giao diện',exact:true}).selectOption('dark');
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(selected).toHaveAttribute('data-palace-index', palaceIndex!);
 await other.close();
});

test('both appearances pass axe in chart, reading and drawer states', async ({page}) => {
 await page.setViewportSize({width:390,height:844});
 await page.goto('/tu-vi');
 await page.getByRole('button',{name:'Lập lá số'}).click();
 await expect(page.locator('.traditional-palace')).toHaveCount(12);
 for (const theme of ['light','dark']) {
   await page.getByRole('combobox',{name:'Giao diện',exact:true}).selectOption(theme);
   const chart = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
   expect(chart.violations, `chart accessibility in ${theme}`).toEqual([]);
 }
 await page.locator('.traditional-palace').first().click();
 await expect(page.getByRole('dialog')).toBeVisible();
 const dialog = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 expect(dialog.violations.map(v=>v.id)).toEqual([]);
 await page.keyboard.press('Escape');
 await page.setViewportSize({width:1280,height:720});
 await page.getByRole('button',{name:'Đọc từng cung'}).click();
 const reading = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 expect(reading.violations.map(v=>v.id)).toEqual([]);
});

test('showcase and empty state axe in both themes', async ({page}) => {
 for (const path of ['/design-system','/tu-vi']) {
   await page.goto(path);
   for (const theme of ['light','dark','light','dark']) {
     await page.getByRole('combobox',{name:'Giao diện',exact:true}).selectOption(theme);
     const report = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
     expect(report.violations, `accessibility on ${path} immediately after switching to ${theme}`).toEqual([]);
   }
 }
});

test('self-hosted CJK face loads the supported branch glyphs', async ({page}) => {
 await page.goto('/');
 const count = await page.evaluate(async () => (await document.fonts.load('400 24px "Noto Serif TC"', '天紫微四柱易子丑寅卯辰巳午未申酉戌亥地人命身')).length);
 expect(count).toBeGreaterThan(0);
});
