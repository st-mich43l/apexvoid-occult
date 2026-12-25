<script lang="ts">
  import type { BirthInput, ChartData, School } from '@/types/chart';
  import type { AnnualAxisDomain } from '@/lib/ziwei/analysis/contracts/annual-axes';
  import { ANNUAL_AXIS_DOMAIN_ORDER, ANNUAL_AXIS_LABEL_VI } from '@/lib/ziwei/presentation/annual-axes-labels';
  import { BRANCHES } from '@/lib/calendar/sexagenary';
  import { SvelteMap } from 'svelte/reactivity';
  import LayerReasons from './LayerReasons.svelte';
  import ScoreReasons from './ScoreReasons.svelte';
  import type { YearPoints } from './annual-cycle';

  type Module = 'palace-overview' | 'major-fortune' | 'monthly-flow';
  let { chart, input, school, year, available, checking, preview = false, onyear, onmodule }: {
    chart: ChartData;
    input: BirthInput; school: School; year: number; available: boolean; checking: boolean;
    /** Xem trước cách tính V0.15 chưa phát hành (`/tu-vi?khi-van=moi`). */
    preview?: boolean;
    onyear: (year: number) => void;
    onmodule: (module: Module) => void;
  } = $props();

  type Cycle = typeof import('./annual-cycle');
  let cycle = $state.raw<Cycle | null>(null);
  let failed = $state(false);
  let owner = '';
  let picked = $state<AnnualAxisDomain | null>(null);
  const points = new SvelteMap<number, YearPoints | null>();
  // Cùng người, cùng phái thì giữ điểm đã tính khi đổi năm xem.
  let person = $derived(JSON.stringify({ ...input, annualYear: '', school, preview }));
  // Giáp 12 năm bắt đầu từ năm Tý.
  let start = $derived(year - (((year - 4) % 12) + 12) % 12);
  let years = $derived(Array.from({ length: 12 }, (_, i) => start + i));

  $effect(() => {
    if (!available) return;
    void person;
    const from = start; const snapshot = { ...input }; const key = school; const version = preview;
    let cancelled = false;
    void (async () => {
      try {
        const module = await import('./annual-cycle');
        if (cancelled) return;
        if (owner !== person) { points.clear(); owner = person; }
        cycle = module; failed = false;
        // Năm đang xem và năm trước tính trước, các năm còn lại nhường luồng chính.
        const order = [year, year - 1, ...Array.from({ length: 12 }, (_, i) => from + i)];
        for (const y of order) {
          if (cancelled) return;
          if (points.has(y)) continue;
          points.set(y, (version ? module.previewForYear : module.pointsForYear)(snapshot, key, y));
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      } catch { if (!cancelled) failed = true; }
    })();
    return () => { cancelled = true; };
  });

  let current = $derived(points.get(year) ?? null);
  let reading = $derived(cycle && current ? cycle.readYear(current, points.get(year - 1)) : null);
  let change = $derived.by(() => {
    if (!reading) return '';
    const parts = [
      reading.rise && `${lower(reading.rise.domain)} tăng ${num(reading.rise.delta)}`,
      reading.fall && `${lower(reading.fall.domain)} giảm ${num(-reading.fall.delta)}`,
    ].filter(Boolean);
    return parts.length ? `So với ${year - 1}, ${parts.join(' và ')} điểm.` : '';
  });
  let selected = $derived<AnnualAxisDomain>(picked ?? reading?.lowest ?? ANNUAL_AXIS_DOMAIN_ORDER[0]!);
  let explanation = $derived(!preview && cycle && current?.[selected] ? cycle.explainAnnualAxis(chart, school, selected) : null);
  let layered = $derived(preview && cycle && current?.[selected] ? cycle.explainAnnualAxisV15(chart, school, selected) : null);
  const label = (domain: AnnualAxisDomain) => ANNUAL_AXIS_LABEL_VI[domain];
  const lower = (domain: AnnualAxisDomain) => label(domain).toLocaleLowerCase('vi');
  const num = (value: number) => value.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  // Trục hiển thị 25–75 (bản xem trước 0–100), tâm 50; phần lệch tính theo % nửa trục.
  let reach = $derived(preview ? 50 : 25);
  const lean = (score: number) => Math.max(-100, Math.min(100, ((score - 50) / reach) * 100));
</script>

<section class="annual-scores" aria-label="Điểm khí vận năm">
  <header>
    <h2>Khí vận năm {year}</h2>
    {#if preview}<p class="preview-note">Bản xem trước của cách tính mới, chưa phát hành. Điểm khác với trang chính.</p>{/if}
    {#if reading && current}
      <p class="year-reading">Cao nhất là {lower(reading.highest)}, thấp nhất là {lower(reading.lowest)}.
        {change}</p>
    {:else}<p class="year-reading" role="status">{failed || (!available && !checking) ? 'Chưa tính được điểm năm cho lá số này.' : 'Đang tính điểm năm…'}</p>{/if}
  </header>

  {#if current}
    <div class="annual-body">
      <div class="axis-list">
        <div class="axis-scale" aria-hidden="true"><span>Áp lực</span><span>50</span><span>Thuận</span></div>
        {#each ANNUAL_AXIS_DOMAIN_ORDER as domain}
          {@const point = current[domain]}
          <button type="button" class="axis-row" aria-pressed={selected === domain} onclick={() => picked = domain}>
            <span class="axis-name">{label(domain)}</span>
            {#if point}
              <span class="axis-balance" aria-hidden="true"><i class:under={point.score < 50} style={`--lean: ${Math.abs(lean(point.score)) / 2}%`}></i></span>
              <span class="axis-score">{num(point.score)}</span>
              <span class="axis-band">{point.band}{point.partial ? ', thiếu một số dữ liệu' : ''}</span>
            {:else}<span class="axis-band">Chưa đủ dữ liệu</span>{/if}
          </button>
        {/each}
      </div>

      <div class="axis-cycle" role="group" aria-label={`${label(selected)} từ ${start} đến ${start + 11}`}>
        <h3>{label(selected)} trong giáp {start}–{start + 11}</h3>
        <div class="cycle-years">
          {#each years as y, i}
            {@const point = points.get(y)?.[selected]}
            <button type="button" class="cycle-year" aria-current={y === year ? 'true' : undefined} disabled={!point} onclick={() => { if (y !== year) onyear(y); }}>
              <span class="cycle-plot" aria-hidden="true">{#if point}<i class:under={point.score < 50} style={`--lean: ${Math.abs(lean(point.score)) / 2}%`}></i>{/if}</span>
              <span class="cycle-branch">{BRANCHES[i]}</span>
              <span class="cycle-label">{String(y).slice(2)}</span>
              <span class="sr-only">Năm {y}, {point ? `${num(point.score)} điểm` : 'chưa có điểm'}</span>
            </button>
          {/each}
        </div>
        <p>Chọn một năm để chuyển lá số sang năm đó.</p>
      </div>
    </div>
    {#if explanation}<ScoreReasons {explanation} name={lower(selected)}/>{/if}
    {#if layered}<LayerReasons explanation={layered} name={lower(selected)}/>{/if}
  {/if}

  <footer>
    <p>Mô hình thử nghiệm, chưa được chuyên gia hiệu chỉnh.</p>
    <div>
      <button class="outline-button" type="button" onclick={() => onmodule('palace-overview')}>Điểm 12 cung</button>
      <button class="outline-button" type="button" onclick={() => onmodule('major-fortune')}>Chi tiết Đại Vận</button>
      <button class="outline-button" type="button" onclick={() => onmodule('monthly-flow')}>Chi tiết Lưu Nguyệt</button>
    </div>
  </footer>
</section>
