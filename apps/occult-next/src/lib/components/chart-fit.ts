export type ChartFitMeasurement = {
  availableWidth: number;
  availableHeight: number;
  intrinsicWidth: number;
  intrinsicHeight: number;
  scale: number;
  starDensity: number;
};

/** Observe the available chart area and the chart's untransformed layout box. */
export function observeChartFit(
  region: HTMLElement,
  chart: HTMLElement,
  onMeasure: (measurement: ChartFitMeasurement) => void,
): () => void {
  let frame = 0;
  let active = true;

  const measure = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!active) return;
      const availableWidth = region.clientWidth;
      const availableHeight = region.clientHeight;
      const intrinsicWidth = chart.offsetWidth;
      const intrinsicHeight = chart.offsetHeight;
      if (!availableWidth || !availableHeight || !intrinsicWidth || !intrinsicHeight) return;

      const palaceCount = chart.querySelectorAll('.palace').length;
      const starDensity = palaceCount
        ? chart.querySelectorAll('.minor-star').length / palaceCount
        : 0;
      onMeasure({
        availableWidth,
        availableHeight,
        intrinsicWidth,
        intrinsicHeight,
        scale: Math.min(availableWidth / intrinsicWidth, availableHeight / intrinsicHeight, 1),
        starDensity,
      });
      window.dispatchEvent(new Event('chartfitchange'));
    });
  };

  const observer = new ResizeObserver(measure);
  observer.observe(region);
  observer.observe(chart);
  document.fonts.ready.then(measure);
  window.addEventListener('resize', measure, { passive: true });
  measure();

  return () => {
    active = false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('resize', measure);
  };
}
