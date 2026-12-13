<script lang="ts">
  import { ArrowRight, ArrowUpRight, Sparkles } from '@lucide/svelte';
</script>
<svelte:head><title>ApexVoid Occult — Khám phá bản mệnh</title></svelte:head>
<main id="main" class="home wrap">
  <section class="home-hero" aria-labelledby="home-title">
    <div class="home-hero-copy">
      <div class="home-kicker"><Sparkles size={15} aria-hidden="true"/> Huyền học phương Đông, một góc nhìn mới</div>
      <h1 id="home-title">Khám phá <span>bản mệnh.</span></h1>
      <p>Khám phá Tử Vi, Bát Tự và Kinh Dịch qua một không gian huyền học phương Đông được thiết kế hiện đại.</p>
      <div class="home-actions"><a class="button" href="/tu-vi">Lập lá số Tử Vi <ArrowRight size={17}/></a><a class="outline-button" href="/bat-tu">Khám phá Bát Tự <ArrowUpRight size={17}/></a></div>
      <div class="home-intro"><span>✦</span> Ba bộ môn. Một không gian để chiêm nghiệm.</div>
    </div>
    <div class="home-art" aria-hidden="true">
      <svg viewBox="0 0 480 400" fill="none"><defs><linearGradient id="home-orbit" x1="25" y1="60" x2="440" y2="365"><stop stop-color="#A78BFA"/><stop offset="1" stop-color="#D8BF8A"/></linearGradient></defs><path d="M240 38 405 200 240 362 75 200Z" stroke="url(#home-orbit)" opacity=".45"/><path d="M240 82 360 200 240 318 120 200Z" stroke="url(#home-orbit)" opacity=".3"/><path d="M85 200h310M240 48v304M130 90l220 220M350 90 130 310" stroke="currentColor" opacity=".12"/><circle cx="240" cy="200" r="82" stroke="url(#home-orbit)"/><circle cx="240" cy="200" r="57" stroke="currentColor" opacity=".18"/><path d="M240 150 252 188 290 200 252 212 240 250 228 212 190 200 228 188Z" fill="url(#home-orbit)" opacity=".8"/><circle cx="240" cy="38" r="4" fill="#D8BF8A"/><circle cx="405" cy="200" r="4" fill="#A78BFA"/><circle cx="75" cy="200" r="4" fill="#A78BFA"/><circle cx="240" cy="362" r="4" fill="#D8BF8A"/></svg>
      <div class="home-art-label"><span>APEXVOID OCCULT</span><strong>Tri thức cổ truyền<br/>cho hành trình của bạn.</strong></div>
    </div>
  </section>
  <section class="home-explore" aria-labelledby="explore-title"><div class="home-section-heading"><div><span class="home-kicker">Khám phá theo cách của bạn</span><h2 id="explore-title">Ba góc nhìn, một hành trình.</h2></div><p>Chọn một bộ môn để bắt đầu khám phá.</p></div>
    <div class="home-bento">
      <a class="home-product product-ziwei" href="/tu-vi"><div class="product-copy"><span class="product-index">01 · BẢN ĐỒ MƯỜI HAI CUNG</span><h3>Tử Vi Đẩu Số</h3><p>Lập lá số, khám phá các cung và theo dõi vận trình qua thời gian.</p><span class="product-link">Lập lá số <ArrowRight size={16}/></span></div><div class="mini-chart" aria-hidden="true">{#each ['Mệnh','Phụ Mẫu','Phúc Đức','Điền Trạch','Huynh Đệ','Quan Lộc','Phu Thê','Nô Bộc','Tử Tức','Tài Bạch','Tật Ách','Thiên Di'] as item}<span>{item}</span>{/each}<strong>紫微</strong></div></a>
      <a class="home-product product-bazi" href="/bat-tu"><div class="product-copy"><span class="product-index">02 · TỨ TRỤ & NGŨ HÀNH</span><h3>Bát Tự</h3><p>Khám phá bốn trụ và sự cân bằng của ngũ hành.</p><span class="product-link">Khám phá Bát Tự <ArrowRight size={16}/></span></div><div class="mini-pillars" aria-hidden="true"><span>甲<br/>子</span><span>丙<br/>寅</span><span>戊<br/>辰</span><span>庚<br/>午</span></div></a>
      <a class="home-product product-library" href="/kinh-dich"><div class="product-copy"><span class="product-index">03 · THƯ VIỆN</span><h3>Kinh Dịch</h3><p>Đọc và tìm hiểu Lục Hào từ nền tảng đến nâng cao.</p><span class="product-link">Mở thư viện <ArrowRight size={16}/></span></div><div class="mini-hexagram" aria-hidden="true">☰<br/>☷</div></a>
    </div>
  </section>
</main>
