<script lang="ts">
  import type { AnnualAxisResult } from '@/lib/ziwei/analysis/modules/annual-axes';
  import type { AnnualAxisDomain } from '@/lib/ziwei/analysis/contracts/annual-axes';
  import { ANNUAL_EVIDENCE_CATEGORY_VI, ANNUAL_EVIDENCE_ROLE_VI, ANNUAL_EVIDENCE_LAYER_VI, ANNUAL_AXIS_BAND_LABEL_VI, ANNUAL_AXIS_LABEL_VI } from '@/lib/ziwei/presentation/annual-axes-labels';
  let { axis, domain }: { axis: AnnualAxisResult; domain: AnnualAxisDomain } = $props();
  const availabilityLabels = { available: 'Đủ dữ liệu', partial: 'Một phần dữ liệu', unavailable: 'Không khả dụng' };
</script>
<section aria-label={`Chi tiết ${ANNUAL_AXIS_LABEL_VI[domain]}`}>
  <h4>Chi tiết · {ANNUAL_AXIS_LABEL_VI[domain]}</h4>
  {#if axis.status === 'unavailable'}<p>Không đủ dữ liệu</p>{:else}
    <p>{ANNUAL_AXIS_BAND_LABEL_VI[axis.band]} · Điểm {axis.score.toFixed(1)}{axis.status === 'partial-data' ? ' · dữ liệu một phần' : ''}</p>
    {#if axis.engine === 'v0.2'}
      <p>Cường độ: {axis.intensity} · Xung đột: {axis.conflict}{typeof axis.annualDelta === 'number' ? ` · Delta ${axis.annualDelta.toFixed(1)}` : ''}</p>
      <h5>Hỗ trợ nổi bật</h5><ul>{#each axis.topSupportDrivers as e}<li>{e.targetPalaceName} · {ANNUAL_EVIDENCE_CATEGORY_VI[e.category]} · {ANNUAL_EVIDENCE_ROLE_VI[e.frameRole]} · {ANNUAL_EVIDENCE_LAYER_VI[e.layer]}</li>{:else}<li>—</li>{/each}</ul>
      <h5>Áp lực nổi bật</h5><ul>{#each axis.topPressureDrivers as e}<li>{e.targetPalaceName} · {ANNUAL_EVIDENCE_CATEGORY_VI[e.category]} · {ANNUAL_EVIDENCE_ROLE_VI[e.frameRole]} · {ANNUAL_EVIDENCE_LAYER_VI[e.layer]}</li>{:else}<li>—</li>{/each}</ul>
    {:else if axis.engine === 'v0.12'}
      <details><summary>Phạm vi dữ liệu các lớp</summary><ul><li>Bản mệnh: {availabilityLabels[axis.v10Trace.natal.availability]}</li><li>Đại Vận: {availabilityLabels[axis.v10Trace.decade.availability]}</li><li>Lưu Niên: {availabilityLabels[axis.v10Trace.annual.availability]}</li><li>Liên hệ: {availabilityLabels[axis.v10Trace.resonance.availability]}</li></ul></details>
    {/if}
  {/if}
</section>
