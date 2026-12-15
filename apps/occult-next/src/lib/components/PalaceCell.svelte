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
    compact = false,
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
    compact?: boolean;
    onselect?: (index: number) => void;
  } = $props();

  let groups = $derived(projectPalaceStars(view.stars, { showAnnual }));
  let palaceElement: HTMLElement = $state()!;
  let visibleBenefic = $state(0);
  let visibleMalefic = $state(0);
  let overflowedStars = $derived(Math.max(0, groups.benefic.length - visibleBenefic) + Math.max(0, groups.malefic.length - visibleMalefic));
  const brightnessFull: Record<string, string> = {
    M: 'Miếu', V: 'Vượng', Đ: 'Đắc', B: 'Bình', H: 'Hãm',
  };
  function description(star: (typeof groups.major)[number]): string {
    return [star.fact.name, star.brightness ? brightnessFull[compactBrightness(star.brightness) ?? ''] ?? star.brightness : '', star.element, starSourceLabel(star.fact)].filter(Boolean).join(' · ');
  }
  $effect(() => {
    if (!interactive || !palaceElement) return;
    const measure = () => {
      const countVisible = (selector: string) => {
        const column = palaceElement.querySelector<HTMLElement>(selector);
        if (!column) return 0;
        const bottom = column.getBoundingClientRect().bottom;
        let count = 0;
        for (const star of column.querySelectorAll<HTMLElement>('.minor-star')) {
          if (star.getBoundingClientRect().bottom <= bottom + 1) count += 1;
          else break;
        }
        return count;
      };
      const nextBenefic = countVisible('.benefic-stars');
      const nextMalefic = countVisible('.malefic-stars');
      if (nextBenefic !== visibleBenefic) visibleBenefic = nextBenefic;
      if (nextMalefic !== visibleMalefic) visibleMalefic = nextMalefic;
    };
    let frame = 0;
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(schedule);
    observer.observe(palaceElement);
    palaceElement.querySelectorAll('.palace-minor-stars, .palace-star-column').forEach(column => observer.observe(column));
    schedule();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  });
</script>

{#snippet contents()}
  <span class="palace-head">
    <span class="palace-canchi"><strong>{view.palace.stem ?? '—'} {view.palace.branch}</strong><span class="cjk" lang="zh-Hant">{view.branchHan}</span></span>
    <span class="palace-name">{view.palace.name}{view.palace.isThan ? ' · THÂN' : ''}</span>
    <span class="palace-fortune">{#if view.palace.majorFortune}<strong>{view.palace.majorFortune.start}–{view.palace.majorFortune.end}</strong>{/if}</span>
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
        <span class="minor-star star-semantic" class:tier-two={star.tier === 2} class:annual-star={star.annual} class:star-overflowed={index >= visibleBenefic} style={star.token ? `--star-color:var(${star.token})` : ''} aria-hidden={index >= visibleBenefic} aria-label={description(star)} title={description(star)}>
          <span>{star.fact.name}</span>{#if star.brightness}<small>({compactBrightness(star.brightness)})</small>{/if}
          {#if star.fact.source?.endsWith('-mutagen')}<small class="star-mutagen">· Hóa</small>{/if}
        </span>
      {/each}
    </span>
    <span class="palace-star-column malefic-stars" aria-label="Sao khác">
      {#each groups.malefic as star, index (`${star.fact.name}|${star.fact.source ?? ''}|${star.fact.targetStar ?? ''}|${index}`)}
        <span class="minor-star star-semantic" class:tier-two={star.tier === 2} class:annual-star={star.annual} class:star-overflowed={index >= visibleMalefic} style={star.token ? `--star-color:var(${star.token})` : ''} aria-hidden={index >= visibleMalefic} aria-label={description(star)} title={description(star)}>
          <span>{star.fact.name}</span>{#if star.brightness}<small>({compactBrightness(star.brightness)})</small>{/if}
          {#if star.fact.source?.endsWith('-mutagen')}<small class="star-mutagen">· Hóa</small>{/if}
        </span>
      {/each}
    </span>
  </span>
  {#if interactive && overflowedStars > 0}<span class="palace-density-summary has-overflow">{overflowedStars} sao còn lại · mở chi tiết</span>{/if}
  {#if interactive && compact && groups.benefic.length + groups.malefic.length}
    <span class="palace-density-total">{groups.benefic.length + groups.malefic.length} sao phụ · mở chi tiết</span>
  {/if}
  {#if showPhi && view.phiFlows.length}
    <span class="palace-phi-flows" aria-label="Phi Hóa">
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
    bind:this={palaceElement}
    class:selected
    class:related
    class:phi-source={phiSource}
    class:phi-target={phiTarget}
    class:temporal-focus={temporalFocus}
    style={`grid-column:${view.column};grid-row:${view.row}`}
    onclick={() => onselect?.(view.palace.index)}
    aria-pressed={selected}
  >{@render contents()}</button>
{:else}
  <div data-palace-index={view.palace.index} data-branch={view.palace.branch} class="palace export-palace" bind:this={palaceElement} style={`grid-column:${view.column};grid-row:${view.row}`}>
    {@render contents()}
  </div>
{/if}
