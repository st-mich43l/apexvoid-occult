<script lang="ts">
  import type { PalaceView } from '../adapters/chart';
  import type { ChartData, School } from '@/types/chart';
  import TraditionalChart from './TraditionalChart.svelte';

  let { views, school, chart, selected = 0, showPhi = false, showAnnual = true, showTransformations = true }: {
    views: PalaceView[];
    school: School;
    chart: ChartData;
    selected?: number;
    showPhi?: boolean;
    showAnnual?: boolean;
    showTransformations?: boolean;
  } = $props();
</script>

<div class="traditional-chart-export" aria-label="Ảnh lá số Tử Vi đầy đủ">
  <TraditionalChart {views} selected={-1} phiIndex={selected} onselect={() => undefined} {school} {chart} {showPhi} {showAnnual} {showTransformations} interactive={false} viewMode="actual" />
</div>
