<script lang="ts">
  import { Menu } from '@lucide/svelte';
  import { afterNavigate } from '$app/navigation';
  import DesktopNavigation from './DesktopNavigation.svelte';
  import ThemeSelector from '../ThemeSelector.svelte';

  // The drawer (and its dialog primitives) is only downloaded when first needed.
  let Drawer = $state<typeof import('./NavigationDrawer.svelte').default | null>(null);
  let drawerOpen = $state(false);
  let trigger: HTMLButtonElement | undefined = $state();

  async function openDrawer() {
    Drawer ??= (await import('./NavigationDrawer.svelte')).default;
    drawerOpen = true;
  }
  afterNavigate(() => { drawerOpen = false; });
</script>

<header class="app-header">
  <div class="app-header-inner">
    <button bind:this={trigger} type="button" class="icon-button drawer-trigger" aria-label="Mở điều hướng" aria-haspopup="dialog" aria-expanded={drawerOpen} onclick={openDrawer}><Menu size={20} /></button>
    <a class="brand" href="/" aria-label="ApexVoid Occult — Trang chủ">
      <svg class="brand-logo" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
        <circle cx="32" cy="32" r="22" stroke="var(--muted)" stroke-width="3" />
        <path d="M8 39c9 3 28-3 48-17" stroke="var(--gold)" stroke-width="2.5" stroke-linecap="round" />
        <path d="M32 16l3.6 11.4L47 31l-11.4 3.6L32 46l-3.6-11.4L17 31l11.4-3.6z" fill="var(--text)" />
      </svg>
      <span>Apexvoid</span>
    </a>
    <DesktopNavigation />
    <div class="app-header-actions"><ThemeSelector /></div>
  </div>
</header>
{#if Drawer}<Drawer bind:open={drawerOpen} returnFocus={() => trigger?.focus()} />{/if}
