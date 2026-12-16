<script lang="ts">
  import type { PalaceView } from '../adapters/chart';
  import { projectPalaceStars, compactBrightness, starSourceLabel } from './palace-presentation';

  let {
    view,
    interactive = false,
    selected = false,
    related = false,
    phiSource = false,
    phiTarget = false,
    temporalFocus = false,
    showPhi = true,
    showAnnual = true,
    fullDetail = false,
    onselect,
  }: {
    view: PalaceView;
    interactive?: boolean;
    selected?: boolean;
    related?: boolean;
    phiSource?: boolean;
    phiTarget?: boolean;
    temporalFocus?: boolean;
    showPhi?: boolean;
    showAnnual?: boolean;
    fullDetail?: boolean;
    onselect?: (index: number) => void;
  } = $props();

  let groups = $derived(projectPalaceStars(view.stars, { showAnnual }));
  const brightnessFull: Record<string, string> = {
    M: 'Miếu', V: 'Vượng', Đ: 'Đắc', B: 'Bình', H: 'Hãm',
  };
  function description(star: (typeof groups.major)[number]): string {
    return [star.fact.name, star.brightness ? brightnessFull[compactBrightness(star.brightness) ?? ''] ?? star.brightness : '', star.element, starSourceLabel(star.fact)].filter(Boolean).join(' · ');
  }
</script>

{#snippet contents()}
  <span class="palace-head">
    <span class="palace-canchi"><strong>{view.palace.stem ?? '—'} {view.palace.branch}</strong><span class="cjk" lang="zh-Hant">{view.branchHan}</span></span>
    <span class="palace-name">{view.palace.name}{view.palace.isThan ? ' · THÂN' : ''}</span>
    <span class="palace-fortune">{#if view.palace.majorFortune}<strong>{view.palace.majorFortune.start}–{view.palace.majorFortune.end}</strong>{/if}</span>
  </span>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -- scrollable annotation region needs keyboard access -->
  <span class="palace-temporal-tags" role="region" aria-label="Dấu hiệu thời gian của cung" tabindex="0">
    {#if view.palace.isSmallLimitPalace}<span>Tiểu Hạn</span>{/if}
    {#if view.palace.isTaiTuePalace}<span>Lưu Thái Tuế</span>{/if}
    {#if view.palace.isLuuNienDaiVan}<span>Lưu niên đại vận</span>{/if}
    {#if view.palace.majorPalaceName}<span>Đại vận: {view.palace.majorPalaceName}</span>{/if}
    {#if view.palace.annualPalaceName}<span>Lưu niên: {view.palace.annualPalaceName}</span>{/if}
  </span>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -- scrollable star region needs keyboard access -->
  <span class="major-stars" role="region" aria-label={groups.major.length ? 'Chính tinh' : 'Vô chính diệu'} tabindex="0">
    {#each groups.major as star, index (`${star.fact.name}|${star.fact.source ?? ''}|${index}`)}
      <span class="major-star star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''} aria-label={description(star)} title={description(star)}>
        <strong>{star.fact.name}</strong>{#if star.brightness}<span class="brightness" aria-label={brightnessFull[compactBrightness(star.brightness) ?? ''] ?? star.brightness}>({compactBrightness(star.brightness)})</span>{/if}
      </span>
    {:else}
      <span class="void-main-star">Vô Chính Diệu</span>
    {/each}
  </span>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -- scrollable star region needs keyboard access -->
  <span class="palace-minor-stars" role="region" aria-label="Cát tinh bên trái; sao còn lại bên phải" tabindex="0">
    <span class="palace-star-column benefic-stars" aria-label="Cát tinh">
      {#each groups.benefic as star, index (`${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}|${index}`)}
        <span class="minor-star star-semantic" class:tier-two={star.tier === 2} class:annual-star={star.annual} style={star.token ? `--star-color:var(${star.token})` : ''} aria-label={description(star)} title={description(star)}>
          <span>{star.fact.name}</span>{#if star.brightness}<small>({compactBrightness(star.brightness)})</small>{/if}
          {#if star.fact.source?.endsWith('-mutagen')}<small class="star-mutagen">· Hóa</small>{/if}
        </span>
      {/each}
    </span>
    <span class="palace-star-column malefic-stars" aria-label="Sao khác">
      {#each groups.malefic as star, index (`${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}|${index}`)}
        <span class="minor-star star-semantic" class:tier-two={star.tier === 2} class:annual-star={star.annual} style={star.token ? `--star-color:var(${star.token})` : ''} aria-label={description(star)} title={description(star)}>
          <span>{star.fact.name}</span>{#if star.brightness}<small>({compactBrightness(star.brightness)})</small>{/if}
          {#if star.fact.source?.endsWith('-mutagen')}<small class="star-mutagen">· Hóa</small>{/if}
        </span>
      {/each}
    </span>
  </span>
  {#if interactive && groups.benefic.length + groups.malefic.length}
    <span class="palace-density-total">{groups.benefic.length + groups.malefic.length} sao phụ · mở cung</span>
  {/if}
  {#if showPhi && view.phiFlows.length && !interactive}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -- scrollable Phi Hóa region needs keyboard access -->
    <span class="palace-phi-flows" role="region" aria-label="Phi Hóa" tabindex="0">
      <span class="palace-region-label">PHI HÓA</span>
      {#each view.phiFlows as flow (`${flow.mutagen}|${flow.starName}|${flow.target?.index ?? 'none'}`)}
        <span class="phi-flow">{flow.mutagen} · {flow.starName} → {flow.target?.name ?? 'Chưa có đích'}{flow.self ? ' · Tự hóa' : ''}</span>
      {/each}
    </span>
  {/if}
  <span class="palace-footer">
    <span class="palace-footer-branch"><strong>{view.palace.branch}</strong></span>
    <span class="palace-changsheng">{#if view.palace.changSheng}<strong>{view.palace.changSheng}</strong>{/if}</span>
    <span class="palace-months">{#if view.palace.flowMonths?.length}<strong>Th. {view.palace.flowMonths.map(item => item.month).join(', ')}</strong>{/if}</span>
  </span>
{/snippet}

{#if interactive}
  <button
    type="button"
    data-palace-index={view.palace.index}
    data-branch={view.palace.branch}
    class="palace"
    class:selected
    class:related
    class:phi-source={phiSource}
    class:phi-target={phiTarget}
    class:temporal-focus={temporalFocus}
    class:full-detail={fullDetail}
    style={`grid-column:${view.column};grid-row:${view.row}`}
    onclick={() => onselect?.(view.palace.index)}
    aria-pressed={selected}
  >{@render contents()}</button>
{:else}
  <div data-palace-index={view.palace.index} data-branch={view.palace.branch} class="palace export-palace" style={`grid-column:${view.column};grid-row:${view.row}`}>
    {@render contents()}
  </div>
{/if}
