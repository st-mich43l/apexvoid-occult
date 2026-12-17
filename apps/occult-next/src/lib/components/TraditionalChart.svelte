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
  // Điện thoại: lá số cao hơn, ô cung hẹp lại, để vừa khít bề ngang mà chữ vẫn lớn hơn. Ảnh xuất luôn dùng khổ đầy đủ.
  let phone = $state(false);
  let compact = $derived(phone && interactive);

  onMount(() => {
    const media = window.matchMedia('(max-width: 760px)');
    const syncPhone = () => { phone = media.matches; };
    syncPhone(); media.addEventListener('change', syncPhone);
    void Promise.all([
      ...new Set(Object.values(CHART_TYPOGRAPHY).flatMap(({ family }) => [400, 500, 600, 700].map(weight => `${weight} 16px "${family}"`))),
    ].map(font => document.fonts.load(font, 'Lá số Tử Vi Mệnh Thân Thiên Đồng ĂÂĐÊÔƠƯ ăâđêôơư'))).then(() => document.fonts.ready).then(() => { measure = browserTextMeasure(); });
    return () => media.removeEventListener('change', syncPhone);
  });

  let layout = $derived(measure && views.length
    ? buildTraditionalChartLayout(views, chart, school, measure, { showAnnual, showMutagens: showTransformations, phiIndex: showPhi ? phiIndex : null, relationships, compact })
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

{#snippet halo(text: ChartText)}
  <text x={text.x} y={text.y} text-anchor={text.anchor} style={`font-family:"${CHART_TYPOGRAPHY[text.role].family}";font-size:${layout!.fontSizes[text.role]}px;font-weight:${text.weight}`}>{text.text}</text>
{/snippet}

<div class="traditional-chart-viewport" class:actual-size={viewMode === 'actual'} class:zoomed={zoomPercent > 100} style={`--chart-aspect-ratio:${layout ? layout.width / layout.height : 0.881}`} role="region" aria-label="Lá số Tử Vi đầy đủ mười hai cung">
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

      {#if !layout.phiCount}<text class="center-seal" aria-hidden="true" x={layout.center.x + layout.center.width / 2} y={layout.center.y + 548} text-anchor="middle" font-size="76">紫微</text>{/if}

      {#each layout.relationshipLines as line, i (i)}
        <line class={`relationship-line role-${line.role}`} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
      {/each}

      <!-- Viền nền đặt riêng bên dưới chữ: paint-order trên chính chữ làm Firefox vẽ đè viền lên các chữ có dấu tiếng Việt. -->
      <g class="metadata-halo" aria-hidden="true">
        {#each layout.metadata as text, i (`${text.text}|${i}`)}{@render halo(text)}{/each}
      </g>

      <g class="traditional-metadata" aria-label="Thông tin lá số">
        {#each layout.metadata as text, i (`${text.text}|${i}`)}
          {@render label(text, text.identity ? 'phi-flow' : '')}
        {/each}
      </g>

      {#each layout.markerLabels as marker, i (`${marker.type}|${i}`)}
        <g class="boundary-marker" data-boundary-marker={marker.type} transform={`translate(${marker.x} ${marker.y})${marker.vertical ? ' rotate(-90)' : ''}`}>
          <rect x="-25" y="-9" width="50" height="18" rx="3" />
          <text text-anchor="middle" dominant-baseline="central">{marker.type}</text>
          <title>{marker.type}: {marker.branches.join(' – ')}</title>
        </g>
      {/each}
    </svg>
  {/if}
  </div>
</div>
