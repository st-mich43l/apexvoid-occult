<script lang="ts">
  import { ELEMENTS, type Element } from '@/lib/bazi/elements';
  import type { ElementStrength } from '@/lib/bazi/element-strength';
  import type { YongShenResult } from '@/lib/bazi/yong-shen';
  import Radar from '../ziwei/visualization/Radar.svelte';
  import { elementColor } from './presentation';
  let { strength, yongShen }: { strength: ElementStrength; yongShen: YongShenResult } = $props();
  let selected: Element | null = $state(null);
  let active = $derived(selected ?? strength.dayMasterElement);
</script>
<section class="bazi-card" aria-label="Ngũ Hành và Dụng Thần"><h2>Ngũ Hành &amp; Dụng Thần</h2><p>Phân tích theo phương pháp truyền thống; đây là kết quả heuristic, không phải xác suất.</p>
  <div class="bazi-pair"><div><div class="bazi-element-list">{#each ELEMENTS as element}<button type="button" style={`--element-color:var(${elementColor(element)})`} aria-pressed={active === element} onclick={() => selected = element}><strong>{element}{element === strength.dayMasterElement ? ', Nhật Chủ' : ''}</strong><span class="bazi-bar" aria-hidden="true"><span style={`width:${strength.normalized[element]}%`}></span></span><span class="amount">{strength.normalized[element]}%, {strength.scores[element]} điểm</span></button>{/each}</div><p>Thang biểu đồ cố định 0–100%.</p>
  <p>{active}: {strength.normalized[active]}%, điểm thô {strength.scores[active]}</p>
  <h3>Nhật Chủ {yongShen.dayMasterVerdict}, {yongShen.methodLabel}</h3><p>Dụng Thần: {yongShen.dungThan.join(', ') || 'Chưa rõ'}. Hỷ Thần: {yongShen.hyThan.join(', ') || 'Chưa rõ'}. Kỵ Thần: {yongShen.kyThan.join(', ') || 'Chưa rõ'}</p><p>Mức độ: {yongShen.confidence}. Phương pháp {yongShen.method}. Mức độ đo độ ổn định khi đổi trọng số, không phải khả năng đúng.</p>{#if yongShen.stability?.alternatives.length}<p>Phương án khác khi đổi trọng số: {yongShen.stability.alternatives.map(item => item.join(', ')).join(' hoặc ')}.</p>{/if}
  </div>
  <Radar scores={ELEMENTS.map(element => strength.normalized[element])} labels={ELEMENTS}/></div>
  <details><summary>Cách tính và lý luận</summary><h4>Đóng góp Ngũ Hành</h4><ul>{#each strength.breakdown as item}<li>{item.element} · {item.source} · {item.points} điểm · {item.reason}</li>{/each}</ul><h4>Lý luận Dụng Thần</h4><ul>{#each yongShen.reasoning as reason}<li>{reason}</li>{/each}{#each yongShen.pipelineNotes as note}<li>{note}</li>{/each}</ul></details>
</section>
