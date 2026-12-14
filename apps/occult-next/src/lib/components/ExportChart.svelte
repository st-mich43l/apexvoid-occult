<script lang="ts">
  import type { PalaceView } from '../adapters/chart';
  import type { ChartData, School } from '@/types/chart';
  import ChartMetadata from './ChartMetadata.svelte';
  import PalaceCell from './PalaceCell.svelte';
  import VoidMarkerOverlay from './VoidMarkerOverlay.svelte';

  let grid: HTMLDivElement = $state()!;
  let { views, school, chart, showPhi = true, showAnnual = true }: { views: PalaceView[]; school: School; chart: ChartData; showPhi?: boolean; showAnnual?: boolean } = $props();
</script>

<div class="export-chart chart-grid" bind:this={grid} aria-label="Ảnh lá số Tử Vi">
  {#each views as view (view.palace.index)}
    <PalaceCell {view} {showPhi} {showAnnual}/>
  {/each}
  <div class="chart-center"><ChartMetadata {chart} {school}/></div>
  <VoidMarkerOverlay {grid} markers={chart.voidMarkers ?? []}/>
</div>
