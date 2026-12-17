import { settleRender } from './settle-render';

const SVG_PROPERTIES = ['fill', 'fill-opacity', 'paint-order', 'stroke', 'stroke-opacity', 'stroke-width', 'stroke-dasharray', 'stroke-linejoin', 'font-family', 'font-size', 'font-weight', 'font-variant', 'letter-spacing', 'text-anchor', 'dominant-baseline'] as const;

/**
 * html-to-image chép nguyên cây con của <svg> mà không tính style, nên màu đặt bằng
 * class CSS sẽ thành đen. Ghi style đã tính vào từng phần tử của bản xuất tạm.
 */
function inlineSvgStyles(root: HTMLElement): void {
  for (const node of root.querySelectorAll<SVGElement>('svg *')) {
    const computed = getComputedStyle(node);
    const values = SVG_PROPERTIES.map(name => [name, computed.getPropertyValue(name)] as const);
    for (const [name, value] of values) if (value) node.style.setProperty(name, value, 'important');
  }
}

function pixelsMatch(left: HTMLCanvasElement, right: HTMLCanvasElement): boolean {
  if (left.width !== right.width || left.height !== right.height) return false;
  const a = left.getContext('2d')!.getImageData(0, 0, left.width, left.height).data;
  const b = right.getContext('2d')!.getImageData(0, 0, right.width, right.height).data;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export async function renderChartPng(element: HTMLElement): Promise<Blob> {
  await document.fonts.ready;
  inlineSvgStyles(element);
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
