import { test, expect } from '@playwright/test';
import { openAssistantDrawer } from './helpers/workspace-actions';

test('uses generated chart, renders untrusted output as text, and clears on chart change', async ({ page }) => {
 let body: any;
 await page.route('**/api/interpret', async route => { body = route.request().postDataJSON(); await route.fulfill({ status: 200, contentType: 'text/event-stream', body: 'event: delta\ndata: "Tử Vi <img src=x onerror=alert(1)>"\n\nevent: done\ndata: {}\n\n' }); });
 await page.goto('/tu-vi'); await page.getByRole('button',{name:'Lập lá số',exact:true}).click(); await openAssistantDrawer(page);
 await expect(page.getByRole('heading',{name:'Luận giải AI'})).toBeVisible();
 const year = await page.locator('.assistant .context').innerText();
 await page.getByLabel('Câu hỏi của bạn').fill('Tổng quan'); await page.getByRole('button',{name:'Gửi câu hỏi'}).click();
 await expect(page.getByLabel('Luận giải AI')).toContainText('Tử Vi <img');
 expect(year).toContain(String(body.chart.annualYear)); expect(body.profile.name).toBe('');
 await expect(page.locator('.assistant img')).toHaveCount(0);
 await page.getByRole('button',{name:'Đóng trợ lý'}).click();
 await page.getByRole('button',{name:'Hồ sơ',exact:true}).click();
 await page.getByLabel('Năm xem', {exact:true}).fill('2030');
 await page.getByRole('button',{name:'Cập nhật lá số'}).click();
 await expect(page.getByRole('dialog',{name:'Trợ lý Tử Vi'})).toHaveCount(0);
 const updatedAssistant = await openAssistantDrawer(page);
 await expect(updatedAssistant.locator('.assistant .context')).toContainText('2030');
 await expect(updatedAssistant.getByLabel('Hội thoại luận giải')).not.toContainText('Tử Vi <img');
 await updatedAssistant.getByLabel('Câu hỏi của bạn').fill('Tổng quan năm mới');
 await updatedAssistant.getByRole('button', { name: 'Gửi câu hỏi' }).click();
 await expect(updatedAssistant.getByLabel('Luận giải AI')).toContainText('Tử Vi <img');
 expect(body.chart.annualYear).toBe(2030);
 expect(body.history).toEqual([]);
});

test('shares optional profile fields only from the applied chart', async ({ page }) => {
 const profiles: Array<{ name: string }> = [];
 await page.route('**/api/interpret', async route => {
   profiles.push(route.request().postDataJSON().profile);
   await route.fulfill({ contentType: 'text/event-stream', body: 'event: delta\ndata: "Kết quả thử"\n\nevent: done\ndata: {}\n\n' });
 });
 await page.goto('/tu-vi');
 if (!await page.locator('.profile-advanced').evaluate((details: HTMLDetailsElement) => details.open)) {
   await page.locator('.profile-advanced > summary').click();
 }
 await page.getByLabel('Tên', { exact: true }).fill('Applied synthetic profile');
 await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
 await page.getByRole('button', { name: 'Hồ sơ', exact: true }).click();
 if (!await page.locator('.profile-advanced').evaluate((details: HTMLDetailsElement) => details.open)) {
   await page.locator('.profile-advanced > summary').click();
 }
 await page.getByLabel('Tên', { exact: true }).fill('Draft synthetic profile');
 await page.getByRole('button', { name: 'Đóng hồ sơ', exact: true }).click();
 const assistant = await openAssistantDrawer(page);
 const sharing = assistant.getByRole('checkbox', { name: /Gửi thêm tên/ });
 await expect(sharing).not.toBeChecked();
 for (const [index, name] of ['', 'Applied synthetic profile'].entries()) {
   if (index) await sharing.check();
   await assistant.getByRole('textbox', { name: 'Câu hỏi của bạn' }).fill('Câu hỏi thử');
   await assistant.getByRole('button', { name: 'Gửi câu hỏi' }).click();
   await expect(assistant.getByText('Kết quả thử', { exact: true })).toHaveCount(index + 1);
   expect(profiles[index]?.name).toBe(name);
 }
 await expect(assistant.getByRole('link', { name: 'Cách xử lý dữ liệu' })).toHaveAttribute('href', '/privacy');
});

test('Trung Châu is unavailable before sending', async ({ page }) => {
 await page.goto('/tu-vi'); await page.getByLabel('Trường phái').selectOption('trung-chau'); await page.getByRole('button',{name:'Lập lá số',exact:true}).click(); await openAssistantDrawer(page);
 await expect(page.getByText('Luận giải AI cho Trung Châu chưa có knowledge pack')).toBeVisible(); await expect(page.getByLabel('Câu hỏi của bạn')).toHaveCount(0);
});

test('reports interrupted streams and permits explicit retry', async ({ page }) => {
 let count = 0; await page.route('**/api/interpret', async route => { count++; await route.fulfill({ status: 200, contentType:'text/event-stream', body: count === 1 ? 'event: delta\ndata: "Một phần"\n\n' : 'event: delta\ndata: "Hoàn tất"\n\nevent: done\ndata: {}\n\n' }); });
 await page.goto('/tu-vi'); await page.getByRole('button',{name:'Lập lá số',exact:true}).click(); await openAssistantDrawer(page); await page.getByLabel('Câu hỏi của bạn').fill('Tổng quan'); await page.getByRole('button',{name:'Gửi câu hỏi'}).click();
 await expect(page.getByRole('alert')).toContainText('trước khi luận giải hoàn tất'); await expect(page.getByText('Một phần')).toBeVisible(); await page.getByRole('button',{name:'Thử lại'}).click(); await expect(page.getByText('Hoàn tất',{exact:true})).toBeVisible(); expect(count).toBe(2);
});

test('can cancel an in-flight request and clear the conversation', async ({ page }) => {
 await page.route('**/api/interpret', async route => { await new Promise(resolve => setTimeout(resolve, 1500)); await route.fulfill({ status:200, contentType:'text/event-stream', body:'event: delta\ndata: "late"\n\nevent: done\ndata: {}\n\n' }).catch(() => {}); });
 await page.goto('/tu-vi'); await page.getByRole('button',{name:'Lập lá số',exact:true}).click(); await openAssistantDrawer(page); await page.getByLabel('Câu hỏi của bạn').fill('Câu hỏi'); await page.getByRole('button',{name:'Gửi câu hỏi'}).click();
 await page.getByRole('button',{name:'Dừng luận giải'}).click(); await expect(page.getByRole('alert')).toContainText('Đã dừng'); await page.getByRole('button',{name:'Xóa hội thoại'}).click(); await expect(page.getByText('Câu hỏi',{exact:true})).toHaveCount(0); await expect(page.getByText('late',{exact:true})).toHaveCount(0);
});

test('mobile assistant opens as a full-height dialog and restores focus', async ({ page }) => {
 await page.setViewportSize({width: 320, height: 700}); await page.goto('/tu-vi'); await page.getByRole('button',{name:'Lập lá số',exact:true}).click();
 const trigger = page.locator('.toolbar-more > summary'); const dialog = await openAssistantDrawer(page); await expect(dialog.getByLabel('Câu hỏi của bạn')).toBeVisible();
 expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy(); await dialog.getByRole('button',{name:'Đóng trợ lý'}).click(); await expect(trigger).toBeFocused();
});

test('counts the seconds while Gemini is still thinking', async ({ page }) => {
 let release = () => {};
 const held = new Promise<void>(resolve => { release = resolve; });
 await page.route('**/api/interpret', async route => { await held; await route.fulfill({ contentType: 'text/event-stream', body: ': dang cho\n\nevent: delta\ndata: "Kết quả thử"\n\nevent: done\ndata: {}\n\n' }); });
 await page.goto('/tu-vi');
 await page.clock.install();
 await page.getByRole('button', { name: 'Lập lá số', exact: true }).click();
 const assistant = await openAssistantDrawer(page);
 await assistant.getByRole('textbox', { name: 'Câu hỏi của bạn' }).fill('Câu hỏi thử');
 await assistant.getByRole('button', { name: 'Gửi câu hỏi' }).click();
 await expect(assistant.getByText('Đang chuẩn bị…')).toBeVisible();
 await page.clock.runFor(20_000);
 await expect(assistant.getByText(/^Đang luận giải, \d+ giây\. Có thể mất hơn một phút\.$/)).toBeVisible();
 release();
 await expect(assistant.getByText('Kết quả thử', { exact: true })).toBeVisible();
 await expect(assistant.getByText(/Đang luận giải/)).toHaveCount(0);
});
