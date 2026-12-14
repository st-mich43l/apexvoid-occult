<script lang="ts">
  import ArticleReader from '../../../lib/features/iching/ArticleReader.svelte';
  let { data } = $props();
</script>
{#key data.article.id}<ArticleReader {data}/>{/key}
