<script lang="ts">
  import { onMount, tick } from 'svelte';
  import type { ChartData, School } from '@/types/chart';
  import type { AnnualAxesResult } from '@/lib/ziwei/analysis/modules/annual-axes';
  import type { MonthlyFlowAnalysis } from '@/lib/ziwei/analysis/modules/monthly-flow/production';
  import { formatMonthViewLabel, monthlyScoreNotes } from '@/lib/ziwei/presentation/monthly-flow-labels';
  let { chart, school, timezone, getAnnual }: { chart: ChartData; school: School; timezone: number; getAnnual: () => Promise<AnnualAxesResult> } = $props();
  let analysis: MonthlyFlowAnalysis | null = $state(null);
  let selected: string | null = $state(null);
  let current: string | null = $state(null);
  let error = $state('');
  let timelineElement: HTMLDivElement | undefined = $state();
  $effect(() => {
    selected;
    const container = timelineElement;
    if (container) void tick().then(() => {
      const active = container.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!active) return;
      const bounds = container.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      if (item.left < bounds.left || item.right > bounds.right) container.scrollLeft += item.left - bounds.left;
    });
  });
  let month = $derived((analysis as MonthlyFlowAnalysis | null)?.monthSummaries.find(m => m.monthKey === selected) ?? null);
  let notes = $derived(monthlyScoreNotes(month?.reasonCodes ?? []));
  let position = $derived((analysis as MonthlyFlowAnalysis | null)?.monthSummaries.findIndex(m => m.monthKey === selected) ?? -1);
  onMount(() => {
    let active = true;
    void (async () => {
      const monthly = await import('@/lib/ziwei/analysis/modules/monthly-flow/production');
      const { resolveMonthlyFlowProductionRoute } = await import('@/lib/ziwei/analysis/modules/monthly-flow/release-policy');
      const route = resolveMonthlyFlowProductionRoute(school);
      const annualResult = route.available ? await getAnnual() : undefined;
      const result = monthly.analyzeMonthlyFlow(chart, { school, annualAxesResult: annualResult });
      const summaries = result.monthSummaries.map(m => ({ ...m, status: m.status === 'resolved' ? 'available' as const : m.status }));
      const options = { annualYear: result.annualYear ?? 0, school, monthSummaries: summaries, timezone };
      if (active) { analysis = result; current = monthly.resolveActualCurrentMonthKey(options); selected = monthly.resolveDefaultSelectedMonthKey(options); }
    })().catch(() => { if (active) error = 'Không thể tải phân tích Lưu Nguyệt.'; });
    return () => { active = false; };
  });
  function move(delta: number) { const next = analysis?.monthSummaries[position + delta]; if (next) selected = next.monthKey; }
</script>
<section aria-label="Lưu Nguyệt" class="advanced-analysis">
  <h3>Lưu Nguyệt {chart.annualYear}</h3>
  {#if error}<p role="alert">{error}</p>{:else if !analysis}<p role="status">Đang tải Lưu Nguyệt…</p>{:else if analysis.status === 'unavailable' && school === 'trung-chau'}<p role="status">Phân tích Lưu Nguyệt hiện chưa hỗ trợ trường phái Trung Châu.</p>{:else if !analysis.monthSummaries.length}<p>Không có tháng Lưu Nguyệt hợp lệ để đánh giá.</p>{:else}
    <p>Phiên bản {analysis.version} · Điểm vận khí là phân tích cấu trúc, không phải xác suất kết quả.</p>
    <div class="analysis-navigation"><button type="button" onclick={() => move(-1)} disabled={position <= 0}>Tháng trước</button><button type="button" onclick={() => move(1)} disabled={position >= analysis.monthSummaries.length - 1}>Tháng sau</button><button type="button" onclick={() => selected = current} disabled={current == null}>Về tháng hiện tại</button></div>
    <div class="timeline" bind:this={timelineElement} aria-label="Các tháng Lưu Nguyệt">{#each analysis.monthSummaries as item (item.monthKey)}<button type="button" class:active={item.monthKey === selected} aria-pressed={item.monthKey === selected} onclick={() => selected = item.monthKey}><strong>{formatMonthViewLabel(item.lunarMonth, item.isLeapMonth)}</strong>{#if item.score != null}<span class="score-track" aria-hidden="true"><span style={`width:${Math.max(0, Math.min(100, item.score))}%`}></span></span>{/if}<span>{item.score == null ? 'Không khả dụng' : item.score.toFixed(1)}{item.monthKey === current ? ' · Hiện tại' : ''}{item.score != null && monthlyScoreNotes(item.reasonCodes).gaps.length ? ' · Thiếu dữ liệu' : ''}</span></button>{/each}</div>
    {#if month}<h4>{formatMonthViewLabel(month.lunarMonth, month.isLeapMonth)}{month.calendarStem && month.calendarBranch ? ` · ${month.calendarStem} ${month.calendarBranch}` : ''}</h4><p>Điểm: {month.score == null ? '—' : month.score.toFixed(1)} · {month.status === 'unavailable' ? 'Không khả dụng' : notes.gaps.length ? 'Thiếu dữ liệu' : 'Đã đánh giá'}</p>
      {#if month.breakdown}<dl><dt>Nền năm</dt><dd>{month.breakdown.annualBaseline}</dd><dt>Cung tháng</dt><dd>{month.breakdown.palace.raw}</dd><dt>Đẩu Quân</dt><dd>×{month.breakdown.palace.dauQuanMultiplier}</dd><dt>Tứ Hóa</dt><dd>{month.breakdown.transformations.finalDelta}</dd></dl>{/if}
      {#if notes.gaps.length}<p>Thiếu dữ liệu:</p><ul>{#each notes.gaps as note}<li>{note}</li>{/each}</ul>{/if}
      {#if notes.unscored.length}<details><summary>Chưa tính vào điểm</summary><p>Các quy tắc này chưa được chuyên gia duyệt.</p><ul>{#each notes.unscored as note}<li>{note}</li>{/each}</ul></details>{/if}
    {/if}
  {/if}
</section>
