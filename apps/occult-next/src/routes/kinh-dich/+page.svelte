<script lang="ts">
  import { onMount } from 'svelte';
  import { ArrowUpRight } from '@lucide/svelte';
  import { articles, articleHref } from '../../lib/features/iching/registry';
  import { readState, type ReadingState, emptyState } from '../../lib/features/iching/storage';
  import type { SearchResult } from '../../lib/features/iching/search';
  import '../../lib/features/iching/library.css';
  let query = $state(''); let results: SearchResult[] = $state([]); let loading = $state(false); let searched = $state(false); let request = 0;
  let reading: ReadingState = $state(emptyState());
  onMount(() => { reading = readState(); });
  async function doSearch() { const current = ++request; const term = query.trim(); searched = !!term; if (!term) { results = []; return; } loading = true; try { const {search} = await import('../../lib/features/iching/search'); const found = await search(term); if (current === request) results = found; } finally { if (current === request) loading = false; } }
</script>
<svelte:head><title>Thư viện Kinh Dịch — ApexVoid Occult</title><meta name="description" content="Thư viện Lục Hào từ căn bản đến nâng cao."/></svelte:head>
<main id="main" class="wrap library library-redesign"><header class="library-intro"><div><span class="home-kicker">Thư viện · Lục Hào</span><h1>Kinh Dịch<span>.</span></h1><p>Khám phá trí tuệ của sự biến đổi qua những bài đọc từ nền tảng đến nâng cao.</p></div><div class="library-emblem cjk" aria-hidden="true">易</div></header>
  <section aria-labelledby="search-heading" class="knowledge-search"><h2 id="search-heading">Tìm trong thư viện</h2><form onsubmit={(event) => { event.preventDefault(); void doSearch(); }}><label for="knowledge-query">Từ khóa tiếng Việt hoặc chữ Hán</label><div><input id="knowledge-query" type="search" bind:value={query} placeholder="Ví dụ: Dụng Thần, 用神"/><button type="submit">Tìm kiếm</button></div></form><div aria-live="polite">{#if loading}<p>Đang tìm…</p>{:else if searched && !results.length}<p>Không tìm thấy kết quả.</p>{:else if searched}<p>{results.length} kết quả</p><ul>{#each results as item}<li><a href={`${articleHref(item.article.slug)}#${item.section}`}><strong>{item.article.title} · {item.title}</strong><span>{item.excerpt}</span></a></li>{/each}</ul>{/if}</div></section>
  {#if reading.bookmarks.length || Object.keys(reading.progress).length}<section class="saved-reading"><h2>Đọc tiếp &amp; bài đã lưu</h2>{#each articles as item}{#if reading.bookmarks.includes(item.id) || reading.progress[item.id]}<a href={`${articleHref(item.slug)}${reading.progress[item.id] ? `#${reading.progress[item.id]}` : ''}`}>{item.title}{reading.bookmarks.includes(item.id) ? ' · Đã lưu' : ' · Đọc tiếp'} →</a>{/if}{/each}</section>{/if}
  <section aria-labelledby="library-heading"><div class="library-section-heading"><h2 id="library-heading">Bắt đầu đọc</h2><p>Ba bài đọc, một hành trình tìm hiểu.</p></div><ol class="editorial-list">{#each articles as item, i (item.id)}<li><a href={articleHref(item.slug)}><span class="editorial-number">0{i+1}</span><span class="editorial-copy"><span>{item.tier} · {item.minutes} phút đọc</span><strong>{item.title}</strong><small>{item.short} · {item.description}</small></span><span class="editorial-han cjk" aria-hidden="true">{item.han}</span><ArrowUpRight size={21} aria-hidden="true"/></a></li>{/each}</ol></section>
</main>
