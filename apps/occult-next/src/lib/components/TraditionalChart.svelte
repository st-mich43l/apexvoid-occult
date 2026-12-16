<script lang="ts">
  import { onMount } from 'svelte';
  import type { ChartData, School } from '@/types/chart';
  import type { PalaceView } from '../adapters/chart';
  import { browserTextMeasure, buildTraditionalChartLayout, type ChartText } from './traditional-chart-layout';

  let {
    views, selected, onselect, school, chart, showPhi = true, showAnnual = true,
    showTransformations = true, phiSource = null, phiTarget = null, temporal = [], relationships = [],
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
    phiSource?: number | null;
    phiTarget?: number | null;
    temporal?: number[];
    relationships?: Array<{ branch: string; targets: Array<{ branch: string; role: string }> }>;
    viewMode?: 'fit' | 'actual';
    zoomPercent?: number;
    interactive?: boolean;
  } = $props();

  let viewport: HTMLDivElement = $state()!;
  let viewportSize = $state({ width: 0, height: 0 });
  let layout = $state<ReturnType<typeof buildTraditionalChartLayout> | null>(null);
  let measure = $state<ReturnType<typeof browserTextMeasure> | null>(null);

  onMount(() => {
    const observer = new ResizeObserver(entries => {
      const box = entries[0]?.contentRect;
      if (box) viewportSize = { width: box.width, height: box.height };
    });
    observer.observe(viewport);
    void Promise.all([
      document.fonts.load('400 14px "Roboto Condensed Variable"', 'Lá số Tử Vi Mệnh Thân Thiên Đồng'),
      document.fonts.load('400 14px "Noto Serif TC"', '子丑寅卯辰巳午未申酉戌亥'),
    ]).then(() => document.fonts.ready).then(() => { measure = browserTextMeasure(); });
    return () => observer.disconnect();
  });

  $effect(() => {
    if (!measure || !views.length) { layout = null; return; }
    layout = buildTraditionalChartLayout(views, chart, school, measure, { showAnnual, showPhi, relationships });
  });

  let display = $derived.by(() => {
    if (!layout || (viewMode === 'fit' && (!viewportSize.width || !viewportSize.height))) return { width: 0, height: 0, stageWidth: 0, stageHeight: 0 };
    const scale = viewMode === 'fit'
      ? Math.min(viewportSize.width / layout.width, viewportSize.height / layout.height) * zoomPercent / 100
      : zoomPercent / 100;
    const width = Math.max(1, layout.width * scale);
    const height = Math.max(1, layout.height * scale);
    return { width, height, stageWidth: Math.max(viewportSize.width, width), stageHeight: Math.max(viewportSize.height, height) };
  });

  function color(text: ChartText): string {
    return text.token ? `var(${text.token})` : 'var(--text)';
  }

  function handleKey(event: KeyboardEvent, index: number) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onselect(index);
    }
  }

  function handleClick(event: MouseEvent, index: number) {
    (event.currentTarget as SVGGElement).focus();
    onselect(index);
  }
</script>

<div class="traditional-chart-viewport" bind:this={viewport} class:actual-size={viewMode === 'actual'} class:zoomed={zoomPercent > 100} role="region" aria-label="Lá số Tử Vi đầy đủ mười hai cung">
  {#if layout && display.width}
    <div class="traditional-chart-stage" class:oversized={display.width > viewportSize.width || display.height > viewportSize.height} style={`width:${display.stageWidth}px;height:${display.stageHeight}px`}>
      <svg
        class="traditional-chart"
        class:has-relationships={layout.relationshipLines.length > 0}
        data-intrinsic-width={layout.width}
        data-intrinsic-height={layout.height}
        data-expected-stars={layout.starCount}
        data-projected-star-identities={JSON.stringify(layout.cells.flatMap(cell => cell.stars.map(star => `${cell.branch}|${star.identity}`)))}
        data-phi-count={layout.phiCount}
        data-center-x={layout.center.x}
        data-center-y={layout.center.y}
        data-center-width={layout.center.width}
        data-center-height={layout.center.height}
        data-display-width={display.width}
        data-display-height={display.height}
        width={display.width}
        height={display.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="group"
        aria-label={`Lá số ${school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}, ${layout.starCount} sao, đủ mười hai cung`}
        preserveAspectRatio="xMidYMid meet"
      >
        <title>Lá số Tử Vi đầy đủ · {school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}</title>
        <rect class="traditional-chart-background" x="0" y="0" width={layout.width} height={layout.height}/>
        <rect class="traditional-chart-center" x={layout.center.x} y={layout.center.y} width={layout.center.width} height={layout.center.height}/>

        {#each layout.cells as cell (cell.index)}
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -- each palace is a keyboard-accessible SVG chart control -->
          <g
            class="traditional-palace"
            class:selected={cell.index === selected}
            class:temporal-focus={temporal.includes(cell.index)}
            class:related={relationships.some(relation => relation.targets.some(target => target.branch === cell.branch))}
            class:phi-source={views.find(view => view.palace.index === cell.index)?.palace.index === phiSource}
            class:phi-target={views.find(view => view.palace.index === cell.index)?.palace.index === phiTarget}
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
            <rect class="palace-surface" x="0" y="0" width={cell.width} height={cell.height}/>
            <rect class="palace-boundary" x="0" y="0" width={cell.width} height={cell.height}/>
            {#each cell.texts as text, i (`${text.identity ?? text.role}|${i}`)}
              <text
                class={`chart-text text-${text.role}${text.identity?.startsWith('phi|') ? ' phi-flow' : text.identity ? (text.role === 'major' ? ' major-star' : text.role === 'minor' ? ' minor-star' : '') : ''}`}
                data-text-role={text.role}
                data-measured-width={measure?.(text.text, text.role, text.weight) ?? 0}
                data-star-identity={text.identity && !text.identity.startsWith('phi|') ? text.identity : undefined}
                data-star-cell={text.identity && !text.identity.startsWith('phi|') ? cell.branch : undefined}
                data-phi-identity={text.identity?.startsWith('phi|') ? text.identity : undefined}
                aria-label={text.title ?? text.text}
                x={text.x} y={text.y} text-anchor={text.anchor}
                font-size={layout.fontSizes[text.role]} font-weight={text.weight}
                style={`fill:${color(text)};font-size:${layout.fontSizes[text.role]}px;font-weight:${text.weight};font-family:${text.role === 'cjk' ? 'var(--font-chart-han)' : 'var(--font-chart)'}`}
              >{text.text}</text>
            {/each}
          </g>
        {/each}

        {#each layout.relationshipLines as line, i (`${line.x1}-${line.y1}-${line.x2}-${line.y2}-${i}`)}
          <line class={`relationship-line role-${line.role}`} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2}/>
        {/each}

        {#each layout.markerLabels as marker, i (`${marker.type}|${marker.branches.join('|')}|${i}`)}
          <g class={`boundary-marker marker-${marker.type.toLowerCase()}`} data-boundary-marker={marker.type} transform={`translate(${marker.x} ${marker.y})`}>
            <rect x="-23" y="-9" width="46" height="18"/>
            <text y="0" text-anchor="middle" dominant-baseline="central">{marker.type}</text>
            <title>{marker.type}: {marker.branches.join(' – ')}</title>
          </g>
        {/each}

        <g class="traditional-metadata" aria-label="Thông tin lá số">
          {#each layout.metadata as text, i (`${text.text}|${i}`)}
            <text class={`chart-text text-${text.role}`} data-text-role={text.role} data-measured-width={measure?.(text.text, text.role, text.weight) ?? 0} x={text.x} y={text.y} text-anchor={text.anchor} font-size={layout.fontSizes[text.role]} font-weight={text.weight} style={`fill:${color(text)};font-size:${layout.fontSizes[text.role]}px;font-weight:${text.weight};font-family:${text.role === 'cjk' ? 'var(--font-chart-han)' : 'var(--font-chart)'}`}>{text.text}</text>
          {/each}
        </g>
      </svg>
    </div>
  {/if}
</div>
