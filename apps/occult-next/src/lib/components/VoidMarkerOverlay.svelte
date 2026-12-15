<script lang="ts">
  import type { ChartVoidMarker } from '@/types/chart';

  let { grid, markers }: { grid: HTMLElement; markers: ChartVoidMarker[] } = $props();
  let geometry: { width: number; height: number; text: string; accent: string; error: string; chart: string; markers: Array<{ type: string; x: number; y: number; branches: string[] }> } | null = $state(null);

  function measure() {
    if (!grid) return;
    const bounds = grid.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const rendered = markers.flatMap(marker => {
      const branches = marker.branches.slice(0, 2);
      if (branches.length !== 2) return [];
      const cells = branches.map(branch => grid.querySelector<HTMLElement>(`[data-branch="${CSS.escape(branch)}"]`));
      if (!cells[0] || !cells[1]) return [];
      const rects = cells.map(cell => cell!.getBoundingClientRect());
      const center = (rect: DOMRect) => ({ x: rect.left - bounds.left + rect.width / 2, y: rect.top - bounds.top + rect.height / 2 });
      const a = center(rects[0]!);
      const b = center(rects[1]!);
      let x = (a.x + b.x) / 2;
      let y = (a.y + b.y) / 2;
      if (Math.abs(a.y - b.y) < 1) {
        const top = rects[0]!.top < bounds.top + bounds.height / 2 ? rects[0]! : rects[1]!;
        y = top.top < bounds.top + bounds.height / 2
          ? top.bottom - bounds.top
          : top.top - bounds.top;
      }
      return [{ type: marker.type, x, y, branches }];
    });
    const palette = getComputedStyle(grid);
    geometry = {
      width: bounds.width,
      height: bounds.height,
      text: palette.getPropertyValue('--text').trim(),
      accent: palette.getPropertyValue('--accent').trim(),
      error: palette.getPropertyValue('--error').trim(),
      chart: palette.getPropertyValue('--chart').trim(),
      markers: rendered,
    };
  }

  $effect(() => {
    markers;
    if (!grid) return;
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    grid.querySelectorAll('.palace, .chart-center').forEach(element => observer.observe(element));
    window.addEventListener('resize', measure);
    window.addEventListener('chartfitchange', measure);
    requestAnimationFrame(measure);
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); window.removeEventListener('chartfitchange', measure); };
  });
</script>

{#if geometry && geometry.markers.length}
  <svg class="void-marker-overlay" viewBox={`0 0 ${geometry.width} ${geometry.height}`} aria-label="Ranh giới Tuần và Triệt">
    {#each geometry.markers as marker, index (`${marker.type}|${marker.branches.join('|')}|${index}`)}
      <g class={`void-marker is-${marker.type.toLowerCase()}`} transform={`translate(${marker.x} ${marker.y})`}>
        <title>{marker.type}: {marker.branches.join(' – ')}</title>
        <rect x="-27" y="-10" width="54" height="20" rx="3" fill={geometry.chart} stroke={marker.type === 'Triệt' ? geometry.error : geometry.accent} />
        <text text-anchor="middle" dominant-baseline="central" fill={geometry.text} style="font-family:Be Vietnam Pro, sans-serif;font-size:10px;font-weight:700">{marker.type}</text>
      </g>
    {/each}
  </svg>
{/if}
