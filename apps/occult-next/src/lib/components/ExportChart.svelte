<script lang="ts">
  import type { PalaceView } from '../adapters/chart';
  import type { ChartData, School } from '@/types/chart';
  import TraditionalChart from './TraditionalChart.svelte';
  import { CHART_TYPOGRAPHY } from './traditional-chart-layout';

  // html-to-image chỉ nhúng font mà một phần tử HTML đang dùng, không đọc chữ trong <svg>.
  const families = [...new Set([...Object.values(CHART_TYPOGRAPHY).map(item => item.family), 'Noto Serif TC'])];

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
  {#each families as family (family)}<span class="export-font" style={`font-family:"${family}"`}></span>{/each}
  <TraditionalChart {views} selected={-1} phiIndex={selected} onselect={() => undefined} {school} {chart} {showPhi} {showAnnual} {showTransformations} interactive={false} viewMode="actual" />
</div>
