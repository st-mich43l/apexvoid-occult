<script lang="ts">
  import { onMount } from 'svelte';
  let { grid, selected, related }: { grid: HTMLElement; selected: number; related: number[] } = $props();
  let geometry: { width: number; height: number; cx: number; cy: number; cw: number; ch: number; lines: Array<{x1: number; y1: number; x2: number; y2: number}> } | null = $state(null);
  function measure() {
    if (!grid) return;
    const bounds = grid.getBoundingClientRect();
    const center = grid.querySelector<HTMLElement>('.chart-center')?.getBoundingClientRect();
    const focus = grid.querySelector<HTMLElement>(`[data-palace-index="${selected}"]`)?.getBoundingClientRect();
    if (!center || !focus || !bounds.width || !bounds.height) { geometry = null; return; }
    const x = (r: DOMRect) => r.left - bounds.left + r.width / 2;
    const y = (r: DOMRect) => r.top - bounds.top + r.height / 2;
    const lines = related.flatMap(index => {
      const rect = grid.querySelector<HTMLElement>(`[data-palace-index="${index}"]`)?.getBoundingClientRect();
      return rect ? [{ x1: x(focus), y1: y(focus), x2: x(rect), y2: y(rect) }] : [];
    });
    geometry = { width: bounds.width, height: bounds.height, cx: center.left - bounds.left, cy: center.top - bounds.top, cw: center.width, ch: center.height, lines };
  }
  $effect(() => { selected; related; if (grid) requestAnimationFrame(measure); });
  onMount(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    grid.querySelectorAll('.palace, .chart-center').forEach(element => observer.observe(element));
    window.addEventListener('resize', measure);
    window.addEventListener('chartfitchange', measure);
    measure();
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); window.removeEventListener('chartfitchange', measure); };
  });
</script>
{#if geometry}
  <svg class="relationship-overlay" viewBox={`0 0 ${geometry.width} ${geometry.height}`} aria-hidden="true">
    <defs><clipPath id="relationship-center"><rect x={geometry.cx} y={geometry.cy} width={geometry.cw} height={geometry.ch}/></clipPath></defs>
    <g clip-path="url(#relationship-center)">{#each geometry.lines as line}<line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2}/>{/each}</g>
  </svg>
{/if}
