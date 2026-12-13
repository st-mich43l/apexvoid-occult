<script lang="ts">
  import { ArrowUpRight } from '@lucide/svelte';
  import { EXTERNAL_LINK, KINH_DICH_ARTICLES } from '../../lib/navigation/registry';
</script>
<svelte:head><title>Thư viện Kinh Dịch — ApexVoid Occult</title></svelte:head>
<main id="main" class="wrap library library-redesign">
  <header class="library-intro"><div><span class="home-kicker">Thư viện · Lục Hào</span><h1>Kinh Dịch<span>.</span></h1><p>Khám phá trí tuệ của sự biến đổi qua những bài đọc từ nền tảng đến nâng cao.</p></div><div class="library-emblem cjk" aria-hidden="true">易</div></header>
  <section aria-labelledby="library-heading"><div class="library-section-heading"><h2 id="library-heading">Bắt đầu đọc</h2><p>Ba bài đọc, một hành trình tìm hiểu.</p></div><ol class="editorial-list">{#each KINH_DICH_ARTICLES as article, i (article.href)}<li><a href={article.href} {...EXTERNAL_LINK}><span class="editorial-number">0{i + 1}</span><span class="editorial-copy"><span>{article.tier}</span><strong>{article.title}</strong><small>{article.description}</small></span><span class="editorial-han cjk" aria-hidden="true">{article.han}</span><ArrowUpRight size={21} aria-hidden="true"/></a></li>{/each}</ol></section>
  <p class="library-note">Các bài đọc đang dùng giao diện hiện tại (chỉ có nền tối) cho đến khi được chuyển đổi.</p>
</main>
