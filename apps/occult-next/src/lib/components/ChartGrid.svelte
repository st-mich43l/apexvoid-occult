<script lang="ts">
  import type { PalaceView } from '../adapters/chart';
  import type { ChartData, School } from '@/types/chart';
  import TraditionalChart from './TraditionalChart.svelte';

  let {
    views, selected, onselect, school, chart, phiSource = null,
    phiTarget = null, temporal = [], showPhi = true, showAnnual = true,
    showTransformations = true, viewMode = 'fit', zoomPercent = 100, relationships = [],
  }: {
    views: PalaceView[];
    selected: number;
    onselect: (index: number) => void;
    school: School;
    chart: ChartData;
    phiSource?: number | null;
    phiTarget?: number | null;
    temporal?: number[];
    showPhi?: boolean;
    showAnnual?: boolean;
    showTransformations?: boolean;
    viewMode?: 'fit' | 'actual';
    zoomPercent?: number;
    relationships?: Array<{ branch: string; targets: Array<{ branch: string; role: string }> }>;
  } = $props();
</script>

<TraditionalChart
  {views} {selected} {onselect} {school} {chart} {showPhi} {showAnnual} {showTransformations}
  {phiSource} {phiTarget} {temporal} {relationships} {viewMode} {zoomPercent}
/>
