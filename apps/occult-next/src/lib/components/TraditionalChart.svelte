<script lang="ts">
  import { onMount } from 'svelte';
  import type { ChartData, School } from '@/types/chart';
  import type { PalaceView } from '../adapters/chart';
  import { browserTextMeasure, buildTraditionalChartLayout, CHART_TYPOGRAPHY, type ChartText } from './traditional-chart-layout';

  let {
    views, selected, onselect, school, chart, showPhi = false, showAnnual = true, showTransformations = true,
    phiIndex = selected, phiSource = null, phiTarget = null, temporal = [], relationships = [],
    viewMode = 'fit', zoomPercent = 100, interactive = true,
  }: {
    views: PalaceView[];
    selected: number;
    onselect: (index: number) => void;
    school: School;
    chart: ChartData;
    showPhi?: boolean;
    showAnnual?: boolean;
    showTransformations?: boolean;
    /** Cung được liệt kê Phi Hóa ở vùng giữa. */
    phiIndex?: number;
    phiSource?: number | null;
    phiTarget?: number | null;
    temporal?: number[];
    relationships?: Array<{ branch: string; targets: Array<{ branch: string; role: string }> }>;
    viewMode?: 'fit' | 'actual';
    zoomPercent?: number;
    interactive?: boolean;
  } = $props();

  let measure = $state.raw<ReturnType<typeof browserTextMeasure> | null>(null);
  let viewport: HTMLDivElement;

  onMount(() => {
    void Promise.all([
      document.fonts.load('500 12px "Be Vietnam Pro"', 'Lá số Tử Vi Mệnh Thân Thiên Đồng'),
      document.fonts.load('700 20px "Lora Variable"', 'Lá số Tử Vi Mệnh Thân Thiên Đồng'),
      document.fonts.load('400 14px "Noto Serif TC"', '子丑寅卯辰巳午未申酉戌亥'),
    ]).then(() => document.fonts.ready).then(() => { measure = browserTextMeasure(); requestAnimationFrame(fitChart); });
    const resize = new ResizeObserver(() => requestAnimationFrame(fitChart));
    const column = viewport.closest<HTMLElement>('.chart-column');
    if (column) resize.observe(column);
    const head = column?.querySelector<HTMLElement>('.page-header');
    const controls = column?.querySelector<HTMLElement>('.chart-foot');
    if (head) resize.observe(head);
    if (controls) resize.observe(controls);
    window.addEventListener('resize', fitChart);
    return () => { resize.disconnect(); window.removeEventListener('resize', fitChart); };
  });

  let layout = $derived(measure && views.length
    ? buildTraditionalChartLayout(views, chart, school, measure, { showAnnual, showMutagens: showTransformations, phiIndex: showPhi ? phiIndex : null, relationships })
    : null);
  let authoritativeColumns = $derived(views.flatMap(view => {
    const seen = new Set<string>();
    return view.stars.filter(star => {
      const { name, source, targetStar } = star.fact;
      if (['Tuần', 'Triệt', 'Tuần Không', 'Triệt Không'].includes(name)) return false;
      if (!showAnnual && star.annual) return false;
      if (!showTransformations && source?.endsWith('-mutagen')) return false;
      const identity = `${name}|${source ?? ''}|${targetStar ?? ''}`;
      if (seen.has(identity)) return false;
      seen.add(identity);
      return true;
    }).map(star => ({
      branch: view.palace.branch,
      identity: `${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}`,
      column: star.fact.layer === 'major' ? 'major' : star.benefic ? 'benefic' : 'malefic',
    }));
  }));
  let phiTargets = $derived(showPhi ? (views.find(view => view.palace.index === phiIndex)?.phiFlows ?? []).flatMap(flow => flow.target && !flow.self ? [flow.target.index] : []) : []);
  let related = $derived(relationships.flatMap(relation => relation.targets.map(target => target.branch)));
  // Khung ngoài do CSS giữ tỉ lệ; thu phóng chỉ đổi bề rộng của SVG bên trong khung.
  let drawingWidth = $derived(layout && viewMode === 'actual' ? `${layout.width * zoomPercent / 100}px` : `${zoomPercent}%`);

  function fill(text: ChartText): string {
    if (text.badgeWidth) return 'var(--text)';
    return text.token ? `var(${text.token})` : 'var(--text)';
  }
  function handleKey(event: KeyboardEvent, index: number) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onselect(index);
  }
  function handleClick(event: MouseEvent, index: number) {
    (event.currentTarget as SVGGElement).focus({ preventScroll: true });
    onselect(index);
  }

  function fitChart() {
    if (!viewport) return;
    const svg = viewport.querySelector<SVGSVGElement>('.traditional-chart');
    const column = viewport.closest<HTMLElement>('.chart-column');
    if (!svg || !column) return;
    const intrinsicWidth = Number(svg.dataset.intrinsicWidth ?? 960);
    const intrinsicHeight = Number(svg.dataset.intrinsicHeight ?? 992);
    if (viewMode === 'actual') { viewport.style.width = `${intrinsicWidth}px`; return; }
    const header = document.querySelector<HTMLElement>('.app-header')?.getBoundingClientRect().height ?? 0;
    const pageHeading = column.querySelector<HTMLElement>('.page-header')?.getBoundingClientRect().height ?? 0;
    const controls = column.querySelector<HTMLElement>('.chart-foot')?.getBoundingClientRect().height ?? 0;
    const safeBottom = document.querySelector<HTMLElement>('.mobile-nav')?.getBoundingClientRect().height ?? 0;
    const availableHeight = Math.max(180, window.innerHeight - header - pageHeading - controls - safeBottom - 36);
    const constrained = window.innerWidth <= 900 || window.innerHeight <= 500;
    const width = constrained ? column.clientWidth : Math.min(column.clientWidth, availableHeight * intrinsicWidth / intrinsicHeight);
    viewport.style.width = `${Math.max(0, Math.floor(width))}px`;
  }

  $effect(() => { viewMode; zoomPercent; requestAnimationFrame(fitChart); });
</script>

{#snippet label(text: ChartText, extra: string, branch?: string)}
  <text
    class={`chart-text text-${text.role} ${extra}`}
    data-text-role={text.role}
    data-measured-width={measure?.(text.suffix ? `${text.text} ${text.suffix}` : text.text, text.role, text.weight) ?? 0}
    data-star-identity={branch ? text.identity : undefined}
    data-star-cell={branch}
    data-phi-identity={branch ? undefined : text.identity}
    aria-label={text.title}
    x={text.x} y={text.y} text-anchor={text.anchor}
    data-font-family={CHART_TYPOGRAPHY[text.role].family}
    style={`fill:${fill(text)};font-family:"${CHART_TYPOGRAPHY[text.role].family}";font-size:${layout!.fontSizes[text.role]}px;font-weight:${text.weight}`}
  >{text.text}{#if text.suffix}<tspan class="brightness" dx="4">{text.suffix}</tspan>{/if}</text>
{/snippet}

<div bind:this={viewport} class="traditional-chart-viewport" class:actual-size={viewMode === 'actual'} class:zoomed={zoomPercent > 100} style={`--chart-aspect-ratio:${layout ? layout.width / layout.height : 0.765}`} role="region" aria-label="Lá số Tử Vi đầy đủ mười hai cung">
  <div class="traditional-chart-stage">
  {#if layout}
    <svg
      class="traditional-chart"
      class:has-relationships={layout.relationshipLines.length > 0}
      data-intrinsic-width={layout.width}
      data-intrinsic-height={layout.height}
      data-expected-stars={layout.starCount}
      data-projected-star-identities={JSON.stringify(layout.cells.flatMap(cell => cell.stars.map(star => `${cell.branch}|${star.identity}`)))}
      data-authoritative-star-columns={JSON.stringify(authoritativeColumns)}
      data-phi-count={layout.phiCount}
      data-center-x={layout.center.x}
      data-center-y={layout.center.y}
      data-center-width={layout.center.width}
      data-center-height={layout.center.height}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      style={`width:${drawingWidth}`}
      role="group"
      aria-label={`Lá số ${school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}, ${layout.starCount} sao, đủ mười hai cung`}
    >
      <title>Lá số Tử Vi đầy đủ, {school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}</title>
      <rect class="traditional-chart-background" width={layout.width} height={layout.height} />

      {#each layout.cells as cell (cell.index)}
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -- each palace is a keyboard-accessible SVG chart control -->
        <g
          class="traditional-palace"
          class:selected={cell.index === selected}
          class:temporal-focus={temporal.includes(cell.index)}
          class:related={related.includes(cell.branch)}
          class:phi-source={cell.index === phiSource}
          class:phi-target={phiTargets.includes(cell.index) || cell.index === phiTarget}
          data-palace-index={cell.index}
          data-branch={cell.branch}
          data-cell-x={cell.x}
          data-cell-y={cell.y}
          data-cell-width={cell.width}
          data-cell-height={cell.height}
          transform={`translate(${cell.x} ${cell.y})`}
          role={interactive ? 'button' : undefined}
          tabindex={interactive ? 0 : undefined}
          aria-pressed={interactive ? cell.index === selected : undefined}
          onclick={interactive ? event => handleClick(event, cell.index) : undefined}
          onkeydown={interactive ? event => handleKey(event, cell.index) : undefined}
        >
          <rect class="palace-surface palace-boundary" x="1" y="1" width={cell.width - 2} height={cell.height - 2} />
          {#each cell.texts as text, i (`${text.identity ?? text.role}|${i}`)}
            {#if text.badgeWidth}<rect class="mutagen-badge" x={text.anchor === 'middle' ? text.x - text.badgeWidth / 2 : text.anchor === 'end' ? text.x - text.badgeWidth + 4 : text.x - 4} y={text.y - 12.5} width={text.badgeWidth} height="17" rx="3" />{/if}
            {#if text.identity}{@render label(text, text.role === 'major' ? 'major-star' : 'minor-star', cell.branch)}{:else}{@render label(text, '')}{/if}
          {/each}
        </g>
      {/each}

      {#each layout.relationshipLines as line, i (i)}
        <line class={`relationship-line role-${line.role}`} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
      {/each}

      <g class="traditional-metadata" aria-label="Thông tin lá số">
        {#each layout.plaques as plaque}<rect class="metadata-plaque" x={plaque.x} y={plaque.y} width={plaque.width} height={plaque.height} />{/each}
        {#each layout.metadata as text, i (`${text.text}|${i}`)}
          {@render label(text, text.identity ? 'phi-flow' : '')}
        {/each}
      </g>

      {#each layout.markerLabels as marker, i (`${marker.type}|${i}`)}
        <g class="boundary-marker" data-boundary-marker={marker.type} transform={`translate(${marker.x} ${marker.y})`}>
          <rect x="-26" y="-10" width="52" height="20" rx="3" />
          <text text-anchor="middle" dominant-baseline="central">{marker.type}</text>
          <title>{marker.type}: {marker.branches.join(' – ')}</title>
        </g>
      {/each}
    </svg>
  {/if}
  </div>
</div>
