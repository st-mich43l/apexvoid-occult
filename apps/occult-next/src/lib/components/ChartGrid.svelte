<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import TraditionalChart from './TraditionalChart.svelte';

  let props: ComponentProps<typeof TraditionalChart> = $props();
</script>

<TraditionalChart {...props} />
