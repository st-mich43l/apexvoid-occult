<script lang="ts">
  import type { Snippet } from 'svelte';

  let { title, description = '', actions }: { title: string; description?: string; actions?: Snippet } = $props();
</script>

<div class="page-header">
  <div class="page-title">
    <h1>{title}</h1>
    {#if description}<p>{description}</p>{/if}
  </div>
  {#if actions}<div class="page-actions">{@render actions()}</div>{/if}
</div>
