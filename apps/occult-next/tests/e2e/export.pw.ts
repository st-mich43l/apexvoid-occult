/**
 * Fidelity guard for the export's style-property allowlist (lib/export/chart-png.ts):
 * the downloaded PNG must match, pixel for pixel, a render that copies every
 * computed property.
 */
import { test, expect } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const library = createRequire(import.meta.url).resolve('html-to-image/dist/html-to-image.js');

for (const school of ['nam-phai', 'trung-chau']) {
  for (const appearance of ['dark', 'light']) {
    test(`export matches an unfiltered render: ${school}, ${appearance}`, async ({ page }, testInfo) => {
      test.slow();
      await page.goto('/tu-vi');
      await expect(page.getByRole('button', { name: 'Lập lá số' })).toBeEnabled();
      await page.getByLabel('Trường phái').selectOption(school);
      await page.getByRole('button', { name: 'Lập lá số' }).click();
      await expect(page.locator('.traditional-palace')).toHaveCount(12);
      await page.evaluate(() => new MutationObserver(() => {
        const holder = document.querySelector('.export-holder');
        if (holder?.querySelector('.traditional-palace')) (window as unknown as { holder: Node }).holder = holder.cloneNode(true);
      }).observe(document.body, { childList: true, subtree: true }));
      await page.getByLabel('Giao diện ảnh xuất').selectOption(appearance);
      const pending = page.waitForEvent('download');
      await page.getByRole('button', { name: 'PNG' }).click();
      const png = (await readFile((await (await pending).path())!)).toString('base64');
      await page.addScriptTag({ path: library });
      const result = await page.evaluate(async (actual) => {
        const holder = (window as unknown as { holder: HTMLElement }).holder;
        document.body.appendChild(holder);
        const frame = holder.querySelector<HTMLElement>('.export-frame')!;
        await document.fonts.ready;
        // html-to-image chép cây con của <svg> nguyên trạng: bản đối chiếu phải tự ghi mọi thuộc tính đã tính.
        for (const node of frame.querySelectorAll<SVGElement>('svg *')) {
          const computed = getComputedStyle(node);
          for (const [name, value] of Array.from(computed, name => [name, computed.getPropertyValue(name)] as const)) node.style.setProperty(name, value);
        }
        const render = (window as unknown as { htmlToImage: typeof import('html-to-image') }).htmlToImage;
        // WebKit can rasterise an SVG image before its embedded fonts are decoded, so
        // take the reference only once two consecutive renders agree.
        const reference = () => render.toCanvas(frame, { pixelRatio: 2, backgroundColor: getComputedStyle(frame).backgroundColor });
        let full = await reference();
        let settled = false;
        for (let attempt = 0; attempt < 5; attempt++) {
          const next = await reference();
          settled = next.toDataURL() === full.toDataURL();
          full = next;
          if (settled) break;
        }
        const image = new Image();
        image.src = `data:image/png;base64,${actual}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext('2d')!.drawImage(image, 0, 0);
        const a = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
        const b = full.getContext('2d')!.getImageData(0, 0, full.width, full.height).data;
        let different = 0;
        for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) different++;
        holder.remove();
        return { size: [canvas.width, canvas.height], fullSize: [full.width, full.height], different, total: a.length / 4, settled, reference: full.toDataURL().split(',')[1] };
      }, png);
      if (result.different / result.total >= 0.001) {
        await writeFile(testInfo.outputPath('actual.png'), Buffer.from(png, 'base64'));
        await writeFile(testInfo.outputPath('reference.png'), Buffer.from(result.reference!, 'base64'));
        await testInfo.attach('export-actual', { body: Buffer.from(png, 'base64'), contentType: 'image/png' });
        await testInfo.attach('export-reference', { body: Buffer.from(result.reference!, 'base64'), contentType: 'image/png' });
      }
      expect(result.size).toEqual(result.fullSize);
      expect(result.settled).toBe(true);
      expect(result.different / result.total).toBeLessThan(0.001);
    });
  }
}
