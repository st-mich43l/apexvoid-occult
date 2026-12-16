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
    <a class="brand" href="/" aria-label="ApexVoid Occult — Trang chủ">Apexvoid</a>
    <DesktopNavigation />
    <div class="app-header-actions"><ThemeSelector /></div>
  </div>
</header>
{#if Drawer}<Drawer bind:open={drawerOpen} returnFocus={() => trigger?.focus()} />{/if}
