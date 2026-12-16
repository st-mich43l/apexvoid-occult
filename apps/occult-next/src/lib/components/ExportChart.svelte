<script lang="ts">
  import type { PalaceView } from '../adapters/chart';
  import type { ChartData, School } from '@/types/chart';
  import TraditionalChart from './TraditionalChart.svelte';

  let { views, school, chart, showPhi = true, showAnnual = true }: {
    views: PalaceView[];
    school: School;
    chart: ChartData;
    showPhi?: boolean;
    showAnnual?: boolean;
  } = $props();
</script>

<div class="traditional-chart-export" aria-label="Ảnh lá số Tử Vi đầy đủ">
  <TraditionalChart {views} selected={-1} onselect={() => undefined} {school} {chart} {showPhi} {showAnnual} interactive={false} viewMode="actual"/>
</div>
