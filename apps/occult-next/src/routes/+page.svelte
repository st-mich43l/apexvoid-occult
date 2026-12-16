<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import type { BirthInput } from '@/types/chart';
  import { parseBirthHourBranch, parseSolarDate } from '@/lib/ziwei/calculation-input';
  import LaBan, { type Ring } from '../lib/components/LaBan.svelte';
  import { recallWorkspace, rememberWorkspace } from '../lib/chart/workspace-memory';
  import { recallBazi, rememberBazi } from '../lib/features/bazi/memory';

  const hours = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const ranges = ['23–1', '1–3', '3–5', '5–7', '7–9', '9–11', '11–13', '13–15', '15–17', '17–19', '19–21', '21–23'];
  const rings: Array<{ id: Ring; name: string; note: string }> = [
    { id: 'tu-vi', name: 'Tử Vi', note: 'Vòng ngoài, 12 địa chi' },
    { id: 'bat-tu', name: 'Bát Tự', note: 'Vòng giữa, 10 thiên can' },
    { id: 'kinh-dich', name: 'Kinh Dịch', note: 'Vòng trong, 8 quẻ' },
  ];
  // [tên cung, hàng, cột]
  const palaces: Array<[string, number, number]> = [
    ['Nô Bộc', 1, 1], ['Thiên Di', 1, 2], ['Tật Ách', 1, 3], ['Tài Bạch', 1, 4], ['Quan Lộc', 2, 1], ['Tử Tức', 2, 4],
    ['Điền Trạch', 3, 1], ['Phu Thê', 3, 4], ['Phúc Đức', 4, 1], ['Phụ Mẫu', 4, 2], ['Mệnh', 4, 3], ['Huynh Đệ', 4, 4],
  ];
  // Ngày Mậu thì giờ Ngọ là Mậu Ngọ (getHourStem).
  const pillars = [
    ['Năm', '甲', 'moc', '子', 'thuy'], ['Tháng', '丙', 'hoa', '寅', 'moc'],
    ['Ngày', '戊', 'tho', '辰', 'tho'], ['Giờ', '戊', 'tho', '午', 'hoa'],
  ] as const;

  let solarDate = $state('1991-09-21');
  let birthHour = $state('Dậu');
  let gender: 'female' | 'male' = $state('female');
  let ready = $state(false);
  let busy = $state(false);
  let error = $state('');
  let hour: number | null = $state(null);
  let pinned: Ring | null = $state(null);
  let hovered: Ring | null = $state(null);

  onMount(() => {
    const ziwei = recallWorkspace()?.input;
    const bazi = recallBazi()?.draft;
    if (ziwei) { solarDate = ziwei.solarDate; birthHour = ziwei.birthHour; gender = ziwei.gender === 'male' ? 'male' : 'female'; }
    else if (bazi) {
      solarDate = `${bazi.year}-${String(bazi.month).padStart(2, '0')}-${String(bazi.day).padStart(2, '0')}`;
      birthHour = bazi.birthHour === 'Tị' ? 'Tỵ' : bazi.birthHour; gender = bazi.gender === 'M' ? 'male' : 'female';
    }
    ready = true;
    const tick = () => { hour = Math.floor(((new Date().getHours() + 1) % 24) / 2); };
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  });

  function valid(): boolean {
    try { parseSolarDate(solarDate); parseBirthHourBranch(birthHour); error = ''; return true; }
    catch { error = 'Ngày sinh không hợp lệ. Nhập đủ ngày, tháng, năm dương lịch.'; return false; }
  }

  async function openZiwei() {
    if (busy || !valid()) return;
    busy = true;
    try {
      const { makeChart } = await import('../lib/adapters/chart');
      const saved = recallWorkspace();
      const school = saved?.school ?? 'nam-phai';
      const base: BirthInput = saved?.input ?? { solarDate, birthHour, gender, timezone: '7', annualYear: String(new Date().getFullYear()), flowBase: 'luu-nien' };
      const input: BirthInput = { ...base, solarDate, birthHour, gender };
      const chart = makeChart(input, school);
      rememberWorkspace({ input, school, context: saved?.context, generated: { input: { ...input }, school }, selected: chart.menhIndex, mode: 'overview' });
      await goto('/tu-vi');
    } catch { error = 'Không thể lập lá số. Kiểm tra lại ngày sinh và giờ sinh.'; }
    finally { busy = false; }
  }

  async function openBazi() {
    if (busy || !valid()) return;
    busy = true;
    try {
      const [{ calculateProfile, currentLuckIndex }, { BRANCHES }] = await Promise.all([import('../lib/features/bazi/calculation'), import('@/lib/calendar/sexagenary')]);
      const [year, month, day] = solarDate.split('-').map(Number) as [number, number, number];
      const profile = { year, month, day, birthHour: BRANCHES[hours.indexOf(birthHour)]!, gender: gender === 'male' ? 'M' as const : 'F' as const, timezone: recallBazi()?.draft.timezone ?? 7 };
      const { chart } = calculateProfile(profile);
      const now = new Date();
      rememberBazi({ draft: { ...profile }, generated: { ...profile }, pillar: 'day', luck: currentLuckIndex(chart, now), year: chart.luck.annualYears.find(item => item.year === now.getFullYear())?.year ?? null });
      await goto('/bat-tu');
    } catch { error = 'Không thể lập Bát Tự. Kiểm tra lại ngày sinh và giờ sinh.'; }
    finally { busy = false; }
  }
</script>

<svelte:head><title>ApexVoid Occult: lập lá số Tử Vi và Bát Tự</title></svelte:head>

<main id="main" class="home wrap">
  <section class="hero" aria-labelledby="home-title">
    <div class="hero-copy">
      <h1 id="home-title">Biết giờ sinh,<br />mở lá số.</h1>
      <p class="hero-lead">Lập lá số Tử Vi Nam phái hoặc Bát Tự Tử Bình từ ngày giờ sinh của bạn, rồi đọc lần lượt từng cung, từng trụ.</p>
      <form novalidate onsubmit={(event) => { event.preventDefault(); void openZiwei(); }}>
        <div class="hero-fields">
          <label>Ngày sinh dương lịch<input type="date" min="1900-01-01" bind:value={solarDate} disabled={!ready} aria-invalid={!!error} aria-describedby={error ? 'home-error' : undefined} required /></label>
          <label>Giờ sinh<select bind:value={birthHour} disabled={!ready}>{#each hours as name, index}<option value={name}>{name} {ranges[index]} giờ</option>{/each}</select></label>
          <label>Giới tính<select bind:value={gender} disabled={!ready}><option value="female">Nữ</option><option value="male">Nam</option></select></label>
        </div>
        {#if error}<p id="home-error" class="hero-error" role="alert">{error}</p>{/if}
        <div class="hero-actions">
          <button type="submit" class="button" disabled={!ready || busy}>Lập lá số Tử Vi</button>
          <button type="button" class="outline-button" disabled={!ready || busy} onclick={openBazi}>Xem Bát Tự</button>
        </div>
      </form>
      <p class="hero-note">Ngày sinh chỉ được giữ trong bộ nhớ của trang.</p>
    </div>
    <div class="hero-art">
      <LaBan ring={hovered ?? pinned} {hour} />
      <div class="ring-list">
        {#each rings as item (item.id)}
          <button type="button" aria-pressed={pinned === item.id} onclick={() => pinned = pinned === item.id ? null : item.id}
            onmouseenter={() => hovered = item.id} onmouseleave={() => hovered = null} onfocus={() => hovered = item.id} onblur={() => hovered = null}>
            <strong>{item.name}</strong><span>{item.note}</span>
          </button>
        {/each}
      </div>
      <p class="hero-note">{hour === null ? ' ' : `Bây giờ là giờ ${hours[hour]}, ô được tô trên vòng ngoài.`}</p>
    </div>
  </section>

  <section class="subjects" aria-label="Ba bộ môn">
    <article>
      <div class="art-palaces" aria-hidden="true">
        {#each palaces as [name, row, column]}<span class:on={name === 'Mệnh'} style={`grid-area:${row}/${column}`}>{name}</span>{/each}
        <b class="cjk" lang="zh-Hant">紫微</b>
      </div>
      <h2>Tử Vi Đẩu Số</h2><p>Mười hai cung, đại vận mười năm và sao lưu của năm đang xem.</p><a href="/tu-vi">Mở lá số Tử Vi</a>
    </article>
    <article>
      <div class="art-pillars" aria-hidden="true">
        {#each pillars as [label, stem, stemToken, branch, branchToken]}<span class:on={label === 'Ngày'}><small>{label}</small><b class="bazi-han" style={`color:var(--element-${stemToken})`}>{stem}</b><b class="bazi-han" style={`color:var(--element-${branchToken})`}>{branch}</b></span>{/each}
      </div>
      <h2>Bát Tự</h2><p>Bốn trụ năm, tháng, ngày, giờ và sự cân bằng của ngũ hành.</p><a href="/bat-tu">Mở Bát Tự</a>
    </article>
    <article>
      <!-- Địa Thiên Thái: ba hào âm trên, ba hào dương dưới -->
      <div class="art-hexagram" aria-hidden="true"><div>{#each [0, 0, 0, 1, 1, 1] as yang}<i class:yang={yang === 1}></i>{/each}</div></div>
      <h2>Kinh Dịch</h2><p>Thư viện Lục Hào, đọc từ nền tảng đến nâng cao.</p><a href="/kinh-dich">Mở thư viện</a>
    </article>
  </section>
</main>
