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
    <span class="palace-canchi"><span>Can Chi</span><strong>{view.palace.stem ?? '—'} {view.palace.branch}</strong><span class="cjk" lang="zh-Hant">{view.branchHan}</span></span>
    <span class="palace-name">{view.palace.name}{view.palace.isThan ? ' · THÂN' : ''}</span>
    <span class="palace-fortune">{#if view.palace.majorFortune}<span>ĐẠI VẬN</span><strong>{view.palace.majorFortune.start}–{view.palace.majorFortune.end}</strong>{/if}</span>
  </span>
  <span class="palace-temporal-tags">
    {#if view.palace.isSmallLimitPalace}<span>Tiểu Hạn</span>{/if}
    {#if view.palace.isTaiTuePalace}<span>Lưu Thái Tuế</span>{/if}
    {#if view.palace.isLuuNienDaiVan}<span>Lưu niên đại vận</span>{/if}
    {#if view.palace.majorPalaceName}<span>Đại vận: {view.palace.majorPalaceName}</span>{/if}
    {#if view.palace.annualPalaceName}<span>Lưu niên: {view.palace.annualPalaceName}</span>{/if}
  </span>
  <span class="major-stars" aria-label={groups.major.length ? 'Chính tinh' : 'Vô chính diệu'}>
    {#each groups.major as star, index (`${star.fact.name}|${star.fact.source ?? ''}|${index}`)}
      <span class="major-star star-semantic" style={star.token ? `--star-color:var(${star.token})` : ''} aria-label={description(star)} title={description(star)}>
        <strong>{star.fact.name}</strong>{#if star.brightness}<span class="brightness" aria-label={brightnessFull[compactBrightness(star.brightness) ?? ''] ?? star.brightness}>({compactBrightness(star.brightness)})</span>{/if}
      </span>
    {:else}
      <span class="void-main-star">Vô Chính Diệu</span>
    {/each}
  </span>
  <span class="palace-minor-stars" aria-label="Cát tinh bên trái; sao còn lại bên phải">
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
  {#if showPhi && view.phiFlows.length}
    <span class="palace-phi-flows" aria-label="Phi Hóa">
      <span class="palace-region-label">PHI HÓA</span>
      {#each view.phiFlows as flow (`${flow.mutagen}|${flow.starName}|${flow.target?.index ?? 'none'}`)}
        <span class="phi-flow">{flow.mutagen} · {flow.starName} → {flow.target?.name ?? 'Chưa có đích'}{flow.self ? ' · Tự hóa' : ''}</span>
      {/each}
    </span>
  {/if}
  <span class="palace-footer">
    <span class="palace-footer-branch"><small>CHI</small><strong>{view.palace.branch}</strong></span>
    <span class="palace-changsheng">{#if view.palace.changSheng}<small>TRÀNG SINH</small><strong>{view.palace.changSheng}</strong>{/if}</span>
    <span class="palace-months">{#if view.palace.flowMonths?.length}<small>THÁNG</small><strong>{view.palace.flowMonths.map(item => item.month).join(', ')}</strong>{/if}</span>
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
    style={`grid-column:${view.column};grid-row:${view.row}`}
    onclick={() => onselect?.(view.palace.index)}
    aria-pressed={selected}
    aria-label={`${view.palace.name}, ${view.palace.stem ?? ''} ${view.palace.branch}${view.palace.isThan ? ', Thân' : ''}`}
  >{@render contents()}</button>
{:else}
  <div data-palace-index={view.palace.index} data-branch={view.palace.branch} class="palace export-palace" style={`grid-column:${view.column};grid-row:${view.row}`}>
    {@render contents()}
  </div>
{/if}
