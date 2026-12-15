<script lang="ts">
  import type { PalaceView } from '../adapters/chart';
  import type { ChartData, School } from '@/types/chart';
  import ChartMetadata from './ChartMetadata.svelte';
  import PalaceCell from './PalaceCell.svelte';
  import VoidMarkerOverlay from './VoidMarkerOverlay.svelte';
  import Relationships from '../features/ziwei/visualization/Relationships.svelte';

  let grid: HTMLDivElement = $state()!;
  let {
    views, selected, onselect, school, chart, related = [], phiSource = null,
    phiTarget = null, temporal = [], showPhi = true, showAnnual = true, compact = false,
  }: {
    views: PalaceView[];
    selected: number;
    onselect: (index: number) => void;
    school: School;
    chart: ChartData;
    related?: number[];
    phiSource?: number | null;
    phiTarget?: number | null;
    temporal?: number[];
    showPhi?: boolean;
    showAnnual?: boolean;
    compact?: boolean;
  } = $props();
</script>

<div class="chart-grid" bind:this={grid} role="group" aria-label="Lá số Tử Vi mười hai cung">
  {#each views as view (view.palace.index)}
    <PalaceCell
      {view}
      interactive
      selected={view.palace.index === selected}
      related={related.includes(view.palace.index)}
      phiSource={view.palace.index === phiSource}
      phiTarget={view.palace.index === phiTarget}
      temporalFocus={temporal.includes(view.palace.index)}
      {showPhi}
      {showAnnual}
      {compact}
      {onselect}
    />
  {/each}
  <div class="chart-center"><ChartMetadata {chart} {school}/></div>
  <VoidMarkerOverlay {grid} markers={chart.voidMarkers ?? []}/>
  {#if related.length}<Relationships {grid} {selected} {related}/>{/if}
</div>
