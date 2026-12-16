<script lang="ts">
  import type { PalaceView } from '../adapters/chart';

  // Bản đồ gọn cho điện thoại: chỉ tên cung và chính tinh.
  let { views, selected, title, onselect }: { views: PalaceView[]; selected: number; title: string[]; onselect: (index: number) => void } = $props();
  const majors = (view: PalaceView) => view.stars.filter(star => star.fact.layer === 'major');
</script>

<div class="palace-map" role="group" aria-label="Bản đồ gọn mười hai cung">
  {#each views as view (view.palace.index)}
    <button type="button" aria-pressed={view.palace.index === selected} style={`grid-area:${view.row}/${view.column}`} onclick={() => onselect(view.palace.index)}>
      <b>{view.palace.name}</b>
      {#each majors(view) as star (star.fact.name)}<span style={star.token ? `color:var(${star.token})` : ''}>{star.fact.name}</span>{:else}<span class="muted">Vô chính diệu</span>{/each}
    </button>
  {/each}
  <div class="palace-map-center">{#each title as line, i}{#if i === 0}<b>{line}</b>{:else}<span>{line}</span>{/if}{/each}</div>
</div>
