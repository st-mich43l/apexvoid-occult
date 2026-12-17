<script lang="ts">
  import { onMount } from 'svelte';
  import type { Appearance } from '../theme/theme';
  let appearance: Appearance = $state('system');
  let ready = $state(false);
  const choices: Array<{ value: Appearance; label: string }> = [
    { value: 'light', label: 'Sáng' },
    { value: 'dark', label: 'Tối' },
    { value: 'system', label: 'Hệ thống' },
  ];
  onMount(() => { appearance = window.occultAppearance.get(); ready = true; return window.occultAppearance.subscribe(value => appearance = value); });
</script>
<div class="theme-switch" role="group" aria-label="Giao diện">
  {#each choices as choice (choice.value)}
    <button type="button" disabled={!ready} aria-pressed={appearance === choice.value} aria-label={choice.label} title={choice.label} onclick={() => window.occultAppearance.set(choice.value)}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {#if choice.value === 'light'}
          <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.6" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        {:else if choice.value === 'dark'}
          <path d="M19.1 15.2A8 8 0 0 1 8.8 4.9 8.2 8.2 0 1 0 19.1 15.2Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
        {:else}
          <rect x="3" y="4" width="18" height="13" rx="2" stroke="currentColor" stroke-width="1.6" />
          <path d="M8 21h8m-4-4v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        {/if}
      </svg>
    </button>
  {/each}
</div>
