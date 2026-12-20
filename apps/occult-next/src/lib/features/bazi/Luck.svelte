<script lang="ts">
  import { onMount, tick } from 'svelte';
  import type { BaziFullChart } from '@/lib/bazi/bazi-engine';
  import { currentLuckIndex } from './calculation';
  import { annualLuckInterval, GREGORIAN_LUCK_CANDIDATE, type LuckInterval } from '@/lib/bazi/luck-intervals';
  import { han, utcDate, utcInstant } from './presentation';
  let { chart, approximate, candidate, luck = $bindable(), year = $bindable() }: { chart: BaziFullChart; approximate: boolean; candidate: LuckInterval[]; luck: number | null; year: number | null } = $props();
  let timelineElement: HTMLDivElement | undefined = $state();
  function ensureSelectedVisible(container: HTMLDivElement) {
    const selected = container.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!selected) return;
    const bounds = container.getBoundingClientRect(); const item = selected.getBoundingClientRect();
    if (item.left < bounds.left || item.right > bounds.right) container.scrollLeft += item.left - bounds.left;
  }
  $effect(() => { luck; const container = timelineElement; if (container) void tick().then(() => ensureSelectedVisible(container)); });
  onMount(() => {
    const container = timelineElement;
    if (!container) return;
    const observer = new ResizeObserver(() => ensureSelectedVisible(container));
    observer.observe(container);
    return () => observer.disconnect();
  });
  const now = new Date();
  let active = $derived(currentLuckIndex(chart, now));
  let years = $derived(chart.luck.annualYears);
  let selectedYear = $derived(years.find(item => item.year === year) ?? null);
  let candidateYear = $derived(selectedYear && candidate.length ? annualLuckInterval(selectedYear.year, candidate) : null);
  let yearIndex = $derived(years.findIndex(item => item.year === year));
  let groups = $derived([...new Set(years.map(item => item.luckPillarIndex))]);
  function chooseYear(next: number) { const item = years.find(entry => entry.year === next); if (item) { year = item.year; luck = item.luckPillarIndex; } }
</script>
<section class="bazi-card" aria-label="Đại Vận Bát Tự"><h2>Đại Vận</h2><p>Khởi vận: {chart.luck.startAgeYear} năm {chart.luck.startAgeMonth} tháng {chart.luck.startAgeDay} ngày {#if approximate} · Ước tính theo khoảng giờ sinh.{:else} · {utcDate(chart.luck.startDate)} UTC (quy ước hiện hành).{/if}</p>
  {#if active === null}<p>Chưa đến kỳ Đại Vận đầu tiên.</p>{/if}
  <div class="bazi-controls"><button type="button" disabled={luck == null || luck <= 0} onclick={() => luck = (luck ?? 0) - 1}>Vận trước</button><button type="button" disabled={luck == null || luck >= chart.luck.pillars.length - 1} onclick={() => luck = (luck ?? -1) + 1}>Vận sau</button><button type="button" disabled={active === null} onclick={() => luck = active}>Về vận hiện tại</button></div>
  <div class="bazi-timeline" bind:this={timelineElement} aria-label="Các kỳ Đại Vận">{#each chart.luck.pillars as period, index}<button type="button" class:active={luck === index} class:now={active === index} aria-pressed={luck === index} onclick={() => luck = index}><span>{period.startDate.getUTCFullYear()}</span><span class="bazi-han" lang="zh-Hant">{han(period.pillar.stem)}{han(period.pillar.branch)}</span><strong>{period.pillar.stem} {period.pillar.branch}</strong><span>{active === index ? 'Hiện hành' : `${period.startAgeYear} tuổi`}</span></button>{/each}</div>
  {#if luck != null && luck >= 0 && chart.luck.pillars[luck]}{@const period = chart.luck.pillars[luck]}<p>Đang xem: {period.pillar.stem} {period.pillar.branch}, {period.tenGod}, {period.lifeStage}. {#if !approximate}Bắt đầu {utcDate(period.startDate)} UTC, {/if}khi {period.startAgeYear} tuổi {period.startAgeMonth} tháng {period.startAgeDay} ngày.</p>{:else if luck === -1}<p>Đang xem giai đoạn trước khởi vận.</p>{/if}
  {#if candidate.length}<details><summary>Đối chiếu lịch Gregorian · đang thẩm định</summary>
    <p>Quy ước {GREGORIAN_LUCK_CANDIDATE} · Khởi vận {utcInstant(candidate[0]!.startDate)}.</p>
    <ol>{#each candidate as period}<li>{period.pillar.stem} {period.pillar.branch} · {period.startAgeYear} tuổi · {utcInstant(period.startDate)} → {utcInstant(period.endDate)}</li>{/each}</ol>
  </details>{/if}
</section>
<section class="bazi-card" aria-label="Lưu Niên Bát Tự"><h2>Lưu Niên</h2><p>Năm hiển thị là nhãn Gregorian cho chu kỳ Lập Xuân, không phải khoảng thời gian chính xác từ tháng 1 đến tháng 12.</p>
  <div class="bazi-controls"><button type="button" disabled={yearIndex <= 0} onclick={() => chooseYear(years[yearIndex - 1]!.year)}>Năm trước</button><button type="button" disabled={yearIndex < 0 || yearIndex >= years.length - 1} onclick={() => chooseYear(years[yearIndex + 1]!.year)}>Năm sau</button><button type="button" disabled={!years.some(item => item.year === now.getFullYear())} onclick={() => chooseYear(now.getFullYear())}>Về năm hiện tại</button><label>Chọn năm <select value={year ?? ''} onchange={(event) => chooseYear(Number(event.currentTarget.value))}><option value="" disabled>Chọn năm</option>{#each years as item}<option value={item.year}>{item.year}</option>{/each}</select></label></div>
  {#if selectedYear}<p>Năm {selectedYear.year} · {selectedYear.age} tuổi · {selectedYear.pillar.stem} {selectedYear.pillar.branch} · {selectedYear.tenGod} · {selectedYear.lifeStage}{selectedYear.year === now.getFullYear() ? ' · Năm Gregorian hiện tại' : ''}</p>{/if}
  {#if candidateYear}<details><summary>Khoảng Lập Xuân và giao Đại Vận · đối chiếu</summary>
    <p>{utcInstant(candidateYear.start)} → {utcInstant(candidateYear.end)}</p>
    {#if candidateYear.beforeFirst}<p>Có thời gian trước khởi vận.</p>{/if}
    <ul>{#each candidateYear.overlaps as period}<li>Đại Vận {period.index + 1} · {utcInstant(period.start)} → {utcInstant(period.end)}</li>{/each}</ul>
    {#if candidateYear.beyondLast}<p>Có thời gian ngoài chuỗi đã tính.</p>{/if}
  </details>{/if}
  {#each groups as group}<details open={group === (selectedYear?.luckPillarIndex ?? active ?? -1)}><summary>{group === -1 ? 'Trước khởi vận' : `Đại Vận ${group + 1} · ${chart.luck.pillars[group]?.pillar.stem ?? ''} ${chart.luck.pillars[group]?.pillar.branch ?? ''}`}</summary><div class="bazi-year-list">{#each years.filter(item => item.luckPillarIndex === group) as item}<button type="button" aria-pressed={year === item.year} onclick={() => chooseYear(item.year)}>{item.year} · {item.pillar.stem} {item.pillar.branch} · {item.age} tuổi{item.year === now.getFullYear() ? ' · hiện tại' : ''}</button>{/each}</div></details>{/each}
</section>
