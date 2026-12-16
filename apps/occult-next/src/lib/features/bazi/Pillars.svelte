<script lang="ts">
  import type { BaziFullChart } from '@/lib/bazi/bazi-engine';
  import { polarityElementLabel } from '@/lib/bazi/civil-display';
  import { han, elementToken, starSourceLabels } from './presentation';
  export type PillarKey = 'year' | 'month' | 'day' | 'hour';
  let { chart, selected = $bindable() }: { chart: BaziFullChart; selected: PillarKey } = $props();
  const pillars: Array<{ key: PillarKey; label: string }> = [{ key: 'year', label: 'Trụ Năm' }, { key: 'month', label: 'Trụ Tháng' }, { key: 'day', label: 'Trụ Ngày' }, { key: 'hour', label: 'Trụ Giờ' }];
  let detail = $derived(chart.details[selected]);
</script>

{#snippet glyph(char: string)}
  <span class="glyph"><span class="bazi-han" lang="zh-Hant" style={`color:var(${elementToken(char)})`}>{han(char)}</span><span><strong>{char}</strong><small>{polarityElementLabel(char)}</small></span></span>
{/snippet}

<section class="bazi-card pillar-scroll" aria-label="Tứ Trụ">
  <h2 class="sr-only">Tứ Trụ</h2>
  <div class="pillar-table">
    <span class="row-label"></span>
    {#each pillars as item (item.key)}<button type="button" class="cell head" class:active={selected === item.key} aria-pressed={selected === item.key} onclick={() => selected = item.key}><strong>{item.label}</strong><span class:master={item.key === 'day'}>{item.key === 'day' ? 'Nhật Chủ' : chart.details[item.key].tenGod}</span></button>{/each}
    <span class="row-label">Thiên can</span>
    {#each pillars as item (item.key)}<div class="cell" class:active={selected === item.key}>{@render glyph(chart.details[item.key].pillar.stem)}</div>{/each}
    <span class="row-label">Địa chi</span>
    {#each pillars as item (item.key)}<div class="cell" class:active={selected === item.key}>{@render glyph(chart.details[item.key].pillar.branch)}</div>{/each}
    <span class="row-label">Tàng can</span>
    {#each pillars as item (item.key)}<div class="cell" class:active={selected === item.key}>{#each chart.details[item.key].hiddenStems as hidden (hidden.stem)}<div><strong style={`color:var(${elementToken(hidden.stem)});font-weight:600`}>{hidden.stem}</strong> {hidden.tenGod}</div>{/each}</div>{/each}
    <span class="row-label">Nạp âm</span>
    {#each pillars as item (item.key)}<div class="cell" class:active={selected === item.key}>{chart.details[item.key].nayin}</div>{/each}
    <span class="row-label">Trường sinh</span>
    {#each pillars as item (item.key)}<div class="cell" class:active={selected === item.key}>{chart.details[item.key].lifeStage}{chart.details[item.key].isVoid ? ', Không Vong' : ''}</div>{/each}
    <span class="row-label">Thần sát</span>
    {#each pillars as item (item.key)}<div class="cell last" class:active={selected === item.key}>{chart.details[item.key].stars.map(star => star.name).join(', ') || 'Không có'}</div>{/each}
  </div>
  <div class="pillar-inspector" role="group" aria-label="Chi tiết trụ"><h3>{pillars.find(p => p.key === selected)?.label}: {detail.pillar.stem} {detail.pillar.branch}</h3><p>Can {polarityElementLabel(detail.pillar.stem)}, chi {polarityElementLabel(detail.pillar.branch)}, {detail.tenGod}. {detail.isVoid ? 'Thuộc Không Vong' : 'Không thuộc Không Vong'}.</p><p>Tàng can: {detail.hiddenStems.map(hidden => `${hidden.stem} (${hidden.type}, ${hidden.tenGod})`).join(', ')}.</p><p>Thần sát: {detail.stars.map(star => `${star.name} (${starSourceLabels[star.sourceType]})`).join(', ') || 'Không có dữ liệu'}.</p></div>
</section>
