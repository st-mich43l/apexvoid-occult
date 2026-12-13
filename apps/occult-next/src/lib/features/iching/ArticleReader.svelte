<script lang="ts">
  import { onMount } from 'svelte';
  import { Dialog } from 'bits-ui';
  import { articleHref, type Article, type ArticleMeta } from './registry';
  import { emptyState, readState, writeState, type ReadingState } from './storage';
  import './editorial.css';
  let { data }: { data: { article: Article; previous: ArticleMeta | null; next: ArticleMeta | null } } = $props();
  let reading: ReadingState = $state(emptyState());
  let active = $state(''); let resume = $state(''); let ready = $state(false); let contentsOpen = $state(false); let contentsTrigger: HTMLButtonElement | undefined = $state(); let progress = $derived(Math.max(0, data.article.sections.findIndex(s => s.id === active) + 1));
  let bookmarked = $derived(reading.bookmarks.includes(data.article.id));
  function save() { writeState($state.snapshot(reading)); }
  function toggleBookmark() { reading.bookmarks = bookmarked ? reading.bookmarks.filter(id => id !== data.article.id) : [...reading.bookmarks, data.article.id]; save(); }
  function setPreference(kind: 'large'|'focus', value: boolean) { reading[kind] = value; save(); }
  function clearProgress() { delete reading.progress[data.article.id]; resume = ''; save(); }
  onMount(() => {
    reading = readState(); const saved = reading.progress[data.article.id];
    if (saved && data.article.sections.some(s => s.id === saved) && !location.hash) resume = saved;
    ready = true;
    let maySave = !saved || !!location.hash;
    const allowSaving = () => { maySave = true; };
    for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart']) window.addEventListener(event, allowSaving, { passive: true });
    const observer = new IntersectionObserver(entries => { const visible = entries.filter(e => e.isIntersecting).sort((a,b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (!visible) return; active = visible.target.id; if (maySave) { reading.progress[data.article.id] = active; save(); } }, { rootMargin: '-15% 0px -70% 0px' });
    document.querySelectorAll('[data-reading-section]').forEach(el => observer.observe(el));
    return () => { observer.disconnect(); for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart']) window.removeEventListener(event, allowSaving); };
  });
</script>
<svelte:head><title>{data.article.title} — ApexVoid Occult</title><meta name="description" content={data.article.description}/><link rel="canonical" href={`https://fate.apexvoid.net${articleHref(data.article.slug)}`}/><meta property="og:title" content={`${data.article.title} — ApexVoid Occult`}/><meta property="og:description" content={data.article.description}/><meta property="og:type" content="article"/><meta property="og:url" content={`https://fate.apexvoid.net${articleHref(data.article.slug)}`}/></svelte:head>
<main id="main" class:reading-large={reading.large} class:reading-focus={reading.focus} class="reading-page wrap">
  <nav aria-label="Đường dẫn" class="reading-breadcrumb"><a href="/">Trang chủ</a><span aria-hidden="true">/</span><a href="/kinh-dich">Kinh Dịch</a><span aria-hidden="true">/</span><span aria-current="page">{data.article.title}</span></nav>
  <header class="reading-header"><span class="reading-tier">{data.article.tier} · {data.article.minutes} phút đọc</span><h1>{data.article.title}</h1><p>{data.article.originalHeading}{data.article.originalTier ? ` · ${data.article.originalTier}` : ''}</p><p>{data.article.subtitle}</p><p class="reading-disclaimer">Tài liệu trình bày các quan niệm truyền thống để học tập và tham khảo.</p>
    <div class="reading-actions"><button type="button" class="reading-contents-toggle" bind:this={contentsTrigger} aria-haspopup="dialog" aria-expanded={contentsOpen} onclick={() => contentsOpen = true}>Mục lục</button><button type="button" disabled={!ready} aria-pressed={bookmarked} onclick={toggleBookmark}>{bookmarked ? 'Đã lưu bài' : 'Lưu bài'}</button><button type="button" disabled={!ready} aria-pressed={reading.large} onclick={() => setPreference('large', !reading.large)}>Chữ {reading.large ? 'lớn' : 'thường'}</button><button type="button" disabled={!ready} aria-pressed={reading.focus} onclick={() => setPreference('focus', !reading.focus)}>Chế độ tập trung</button><button type="button" disabled={!ready} onclick={clearProgress}>Xóa tiến độ</button></div>
    {#if resume}<p class="reading-resume">Bạn đã đọc đến <a href={`#${resume}`}>tiếp tục phần trước</a>.</p>{/if}
    <div class="reading-progress" aria-label="Tiến độ theo phần" role="progressbar" aria-valuemin="0" aria-valuemax={data.article.sections.length} aria-valuenow={progress}><span style={`width:${progress / data.article.sections.length * 100}%`}></span></div>
  </header>
  <div class="reading-layout"><aside class="reading-sidebar"><details open><summary>Mục lục</summary><nav aria-label="Mục lục bài viết"><ol>{#each data.article.sections as section}<li><a href={`#${section.id}`} aria-current={active === section.id ? 'location' : undefined}>{section.title}</a></li>{/each}</ol></nav></details></aside>
    <article class="iching-reader" aria-label={data.article.title}>
      {#each data.article.sections as section (section.id)}<section id={section.id} data-reading-section>{@html section.html}</section>{/each}
      <p class="reading-closing">{data.article.footer}</p>
      <nav aria-label="Bài đọc tiếp theo" class="reading-next">{#if data.previous}<a href={articleHref(data.previous.slug)}>← {data.previous.title}</a>{/if}{#if data.next}<a href={articleHref(data.next.slug)}>{data.next.title} →</a>{/if}</nav>
    </article>
  </div>
</main>
<Dialog.Root bind:open={contentsOpen}><Dialog.Portal><Dialog.Overlay class="dialog-overlay"/><Dialog.Content class="dialog-content reading-drawer" onCloseAutoFocus={(event) => { event.preventDefault(); contentsTrigger?.focus({ preventScroll: true }); }}><div class="dialog-bar"><Dialog.Title>Mục lục</Dialog.Title><Dialog.Close class="icon-button" aria-label="Đóng mục lục">×</Dialog.Close></div><Dialog.Description class="sr-only">Các phần trong bài đọc</Dialog.Description><nav aria-label="Mục lục bài viết"><ol>{#each data.article.sections as section}<li><a href={`#${section.id}`} onclick={() => contentsOpen = false}>{section.title}</a></li>{/each}</ol></nav></Dialog.Content></Dialog.Portal></Dialog.Root>
