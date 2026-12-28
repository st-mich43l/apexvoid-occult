<script lang="ts">
  import type { AnnualAxisResult } from '@/lib/ziwei/analysis/modules/annual-axes';
  import type { AnnualAxisDomain } from '@/lib/ziwei/analysis/contracts/annual-axes';
  import { ANNUAL_EVIDENCE_CATEGORY_VI, ANNUAL_EVIDENCE_ROLE_VI, ANNUAL_EVIDENCE_LAYER_VI, ANNUAL_AXIS_BAND_LABEL_VI, ANNUAL_AXIS_LABEL_VI, annualAxisGapVi } from '@/lib/ziwei/presentation/annual-axes-labels';
  import { explainAnnualAxis } from '@/lib/ziwei/analysis/modules/annual-axes/explain';
  import type { ChartData, School } from '@/types/chart';
  import ScoreReasons from './ScoreReasons.svelte';
  let { axis, domain, chart, school }: { axis: AnnualAxisResult; domain: AnnualAxisDomain; chart: ChartData; school: School } = $props();
  let gap = $derived(annualAxisGapVi(axis));
  let explanation = $derived(axis.engine === 'v0.12' ? explainAnnualAxis(chart, school, domain) : null);
</script>
<section aria-label={`Chi tiết ${ANNUAL_AXIS_LABEL_VI[domain]}`}>
  <h4>Chi tiết · {ANNUAL_AXIS_LABEL_VI[domain]}</h4>
  {#if axis.status === 'unavailable'}<p>Không đủ dữ liệu</p>{:else}
    <p>{ANNUAL_AXIS_BAND_LABEL_VI[axis.band]} · Điểm {axis.score.toFixed(1)}{gap ? `, ${gap}` : ''}</p>
    {#if axis.engine === 'v0.2'}
      <p>Cường độ: {axis.intensity} · Xung đột: {axis.conflict}{typeof axis.annualDelta === 'number' ? ` · Delta ${axis.annualDelta.toFixed(1)}` : ''}</p>
      <h5>Hỗ trợ nổi bật</h5><ul>{#each axis.topSupportDrivers as e}<li>{e.targetPalaceName} · {ANNUAL_EVIDENCE_CATEGORY_VI[e.category]} · {ANNUAL_EVIDENCE_ROLE_VI[e.frameRole]} · {ANNUAL_EVIDENCE_LAYER_VI[e.layer]}</li>{:else}<li>—</li>{/each}</ul>
      <h5>Áp lực nổi bật</h5><ul>{#each axis.topPressureDrivers as e}<li>{e.targetPalaceName} · {ANNUAL_EVIDENCE_CATEGORY_VI[e.category]} · {ANNUAL_EVIDENCE_ROLE_VI[e.frameRole]} · {ANNUAL_EVIDENCE_LAYER_VI[e.layer]}</li>{:else}<li>—</li>{/each}</ul>
    {:else if explanation}<ScoreReasons {explanation} name={ANNUAL_AXIS_LABEL_VI[domain].toLocaleLowerCase('vi')}/>
    {/if}
  {/if}
</section>
