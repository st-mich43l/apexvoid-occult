<script lang="ts">
  import { Dialog } from 'bits-ui';
  import { X, ArrowRight } from '@lucide/svelte';
  import { page } from '$app/state';
  import { EXTERNAL_LINK, LEGACY_TU_VI, PRIMARY_NAV, isActive, linkAttributes } from '../../navigation/registry';

  let { open = $bindable(false), returnFocus }: { open?: boolean; returnFocus: () => void } = $props();

  // The drawer belongs to the tablet layout: close it if the window leaves that range.
  $effect(() => {
    if (!open) return;
    const tablet = window.matchMedia('(min-width: 768px) and (max-width: 1023.98px)');
    const sync = () => { if (!tablet.matches) open = false; };
    tablet.addEventListener('change', sync);
    return () => tablet.removeEventListener('change', sync);
  });
</script>

<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Overlay class="dialog-overlay" />
    <Dialog.Content class="dialog-content nav-drawer" onCloseAutoFocus={(event) => { event.preventDefault(); returnFocus(); }}>
      <div class="dialog-bar"><Dialog.Title>Điều hướng</Dialog.Title><Dialog.Close class="icon-button" aria-label="Đóng điều hướng"><X size={20} /></Dialog.Close></div>
      <Dialog.Description class="sr-only">Các khu vực của ApexVoid Occult</Dialog.Description>
      <nav class="drawer-nav" aria-label="Điều hướng chính">
        {#each PRIMARY_NAV as item (item.id)}
          <a href={item.href} {...linkAttributes(item.owner)} aria-current={isActive(item, page.url.pathname) ? 'page' : undefined} onclick={() => { open = false; }}>{item.label}<ArrowRight size={16} aria-hidden="true" /></a>
        {/each}
      </nav>
      <a class="drawer-full" href={LEGACY_TU_VI.href} {...EXTERNAL_LINK}><strong>{LEGACY_TU_VI.label}</strong><span>Tử Vi · {LEGACY_TU_VI.modules}</span></a>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
