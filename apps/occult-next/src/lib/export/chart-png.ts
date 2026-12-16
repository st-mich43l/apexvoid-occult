import { settleRender } from './settle-render';

/** Keep the SVG's computed presentation properties in the exported raster. */

function pixelsMatch(left: HTMLCanvasElement, right: HTMLCanvasElement): boolean {
  if (left.width !== right.width || left.height !== right.height) return false;
  const a = left.getContext('2d')!.getImageData(0, 0, left.width, left.height).data;
  const b = right.getContext('2d')!.getImageData(0, 0, right.width, right.height).data;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export async function renderChartPng(element: HTMLElement): Promise<Blob> {
  await document.fonts.ready;
  const { toCanvas } = await import('html-to-image');
  const options = {
    pixelRatio: 2,
    backgroundColor: getComputedStyle(element).backgroundColor
  };
  // WebKit may decode the SVG before its embedded fonts are ready, even after
  // document.fonts.ready. Wait for two identical renders and fail if unstable.
  const settled = await settleRender(() => toCanvas(element, options), pixelsMatch);
  const blob = await new Promise<Blob | null>((resolve) => settled.toBlob(resolve, 'image/png'));
  if (!blob || blob.size < 1000) throw new Error('empty export');
  return blob;
}
