<script lang="ts">
  import { onMount } from 'svelte';
  import type { Appearance } from '../theme/theme';
  let appearance: Appearance = $state('system');
  let ready = $state(false);
  function change(event: Event) { window.occultAppearance.set((event.currentTarget as HTMLSelectElement).value as Appearance); }
  onMount(() => { appearance = window.occultAppearance.get(); ready = true; return window.occultAppearance.subscribe(value => appearance = value); });
</script>
<label class="theme-select"><span class="sr-only">Giao diện</span><select disabled={!ready} aria-label="Giao diện" value={appearance} onchange={change}><option value="system">Hệ thống</option><option value="dark">Tối</option><option value="light">Sáng</option></select></label>
