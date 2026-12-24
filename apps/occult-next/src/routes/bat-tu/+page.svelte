<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { lunarCalendarNote } from '@/lib/calendar/lunar-calendar-note';
  import { buildBaziText } from '@/lib/bazi/bazi-text';
  import { DEFAULT_CONVENTIONS } from '@/lib/bazi/conventions';
  import PageHeader from '../../lib/components/layout/PageHeader.svelte';
  import EntryArt from '../../lib/components/EntryArt.svelte';
  import Profile from '../../lib/features/bazi/Profile.svelte';
  import Pillars, { type PillarKey } from '../../lib/features/bazi/Pillars.svelte';
  import Elements from '../../lib/features/bazi/Elements.svelte';
  import Luck from '../../lib/features/bazi/Luck.svelte';
  import ExportChart from '../../lib/features/bazi/ExportChart.svelte';
  import { calculateProfile, currentLuckIndex, defaultProfile, offsetMinutes, type BaziSnapshot } from '../../lib/features/bazi/calculation';
  import { hasDraftChanges, recallBazi, rememberBazi } from '../../lib/features/bazi/memory';
  import { starSourceLabels, trueSolarLabel, utcInstant, zonedLabel } from '../../lib/features/bazi/presentation';
  import { renderChartPng } from '../../lib/export/chart-png';
  import '../../styles/bazi.css';
  let draft = $state(defaultProfile());
  let snapshot: BaziSnapshot | null = $state.raw(null);
  let selected: PillarKey = $state('day');
  let selectedLuck: number | null = $state(null);
  let selectedYear: number | null = $state(null);
  let ready = $state(false);
  let formOpen = $state(true);
  let error = $state('');
  let feedback = $state('');
  let exporting = $state(false);
  let exportTheme: 'dark' | 'light' = $state('dark');
  let capturedTheme: 'dark' | 'light' = $state('dark');
  let exportError = $state('');
  let exportElement: HTMLDivElement = $state()!;
  let dirty = $derived(hasDraftChanges(draft, (snapshot as BaziSnapshot | null)?.profile ?? null));
  onMount(() => {
    const saved = recallBazi();
    if (saved) {
      draft = { ...saved.draft }; selected = saved.pillar; selectedLuck = saved.luck; selectedYear = saved.year;
      if (saved.generated) { try { snapshot = calculateProfile(saved.generated); formOpen = hasDraftChanges(saved.draft, saved.generated); } catch { error = 'Không thể khôi phục lá số.'; } }
    }
    ready = true;
    void document.fonts.load('400 24px "Bazi CJK"', '甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥');
    return () => rememberBazi({ draft: { ...$state.snapshot(draft) }, generated: snapshot ? { ...snapshot.profile } : null, pillar: selected, luck: selectedLuck, year: selectedYear });
  });
  function generate() {
    if (exporting) return;
    try {
      const next = calculateProfile($state.snapshot(draft));
      snapshot = next; selected = 'day'; selectedLuck = currentLuckIndex(next.chart, new Date());
      selectedYear = next.chart.luck.annualYears.find(item => item.year === new Date().getFullYear())?.year ?? null;
      error = ''; exportError = ''; feedback = ''; formOpen = false;
    } catch { error = 'Không thể lập lá số. Vui lòng kiểm tra thông tin sinh.'; }
  }
  function exportText(result: BaziSnapshot) {
    const prefix = result.approximate ? 'Giờ sinh ước tính theo địa chi. Lá số dưới đây dùng giờ đại diện.\n' : `Giờ sinh dân sự: ${zonedLabel(result.instant, offsetMinutes(result.profile) / 60)}.\n`;
    const text = buildBaziText(result.chart);
    return prefix + (result.approximate ? text.replace(/^Giờ Mặt Trời thật[^\n]*\n/m, '') : text);
  }
  function downloadText() {
    if (!snapshot) return;
    const url = URL.createObjectURL(new Blob([exportText(snapshot)], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'la-so-bat-tu.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); feedback = 'Đã xuất văn bản.';
  }
  async function copyText() {
    if (!snapshot) return;
    try { await navigator.clipboard.writeText(exportText(snapshot)); feedback = 'Đã sao chép lá số.'; }
    catch { feedback = 'Không thể sao chép trên trình duyệt này.'; }
  }
  async function exportPng() {
    if (!snapshot) return;
    capturedTheme = exportTheme;
    exportError = '';
    exporting = true;
    try {
      await tick();
      await document.fonts.load('400 24px "Bazi CJK"', '甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥');
      const blob = await renderChartPng(exportElement);
      const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'la-so-bat-tu.png'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000); feedback = 'Đã xuất ảnh.';
    } catch { exportError = 'Không thể xuất ảnh. Vui lòng thử lại.'; }
    finally { exporting = false; }
  }
</script>
<svelte:head><title>Lá số Bát Tự — ApexVoid Occult</title></svelte:head>
<main id="main" class="workspace wrap bazi-workspace" class:entry={!snapshot}>
  <PageHeader title="Lá số Bát Tự" description={snapshot ? `${snapshot.profile.gender === 'M' ? 'Nam' : 'Nữ'}, sinh ngày ${snapshot.profile.day} tháng ${snapshot.profile.month} năm ${snapshot.profile.year}, giờ ${snapshot.profile.exactTime ?? snapshot.profile.birthHour}` : 'Nhập ngày giờ sinh để lập Tứ Trụ.'}>
    {#snippet actions()}{#if snapshot}
      <button type="button" class="outline-button" aria-expanded={formOpen} aria-controls="bazi-profile" onclick={() => formOpen = !formOpen}>{formOpen ? 'Đóng hồ sơ' : 'Sửa ngày sinh'}</button>
      <button type="button" class="outline-button" onclick={copyText}>Sao chép</button>
      <button type="button" class="outline-button" onclick={downloadText}>TXT</button>
      <label class="theme-select"><span class="sr-only">Giao diện ảnh</span><select bind:value={exportTheme}><option value="dark">Ảnh tối</option><option value="light">Ảnh sáng</option></select></label>
      <button type="button" class="button" disabled={exporting} onclick={exportPng}>{exporting ? 'Đang xuất…' : 'PNG'}</button>
    {/if}{/snippet}
  </PageHeader>
  <p role="status" class="sr-only">{feedback}</p>
  {#if exportError}<p role="alert" class="error">{exportError}</p>{/if}
  {#if error}<p role="alert" class="error">{error}</p>{/if}
  {#if dirty}<p class="draft-warning" role="status">Hồ sơ đã thay đổi nhưng chưa áp dụng. Lá số và bản xuất dùng thông tin đã lập.</p>{/if}
  <div id="bazi-profile" class="bazi-profile-panel" hidden={!formOpen}><Profile bind:draft {ready} generated={!!snapshot} ongenerate={generate}/></div>
  {#if !snapshot}<EntryArt ring="bat-tu" birthHour={draft.birthHour} />{/if}
  {#if snapshot}
    {@const chart = snapshot.chart}{@const civil = chart.metadata.civil}
    {#if snapshot.birthRange}
      <section class="bazi-card" aria-label="Khoảng giờ sinh">
        <h2>Giờ sinh ước tính</h2>
        <p>Lá số chính dùng giờ đại diện để giữ cách tính hiện hành. Các phương án trong khoảng giờ sinh:</p>
        <ul>{#each snapshot.alternatives as option}<li>{zonedLabel(option.start, offsetMinutes(snapshot.profile) / 60)} → {zonedLabel(option.end, offsetMinutes(snapshot.profile) / 60)} · {option.pillars} · Khởi vận khoảng {option.age}</li>{/each}</ul>
      </section>
    {/if}
    <Pillars {chart} bind:selected/>
    <Elements strength={snapshot.strength} yongShen={snapshot.yongShen}/>
    <div class="bazi-pair">
    <section class="bazi-card" aria-label="Thông tin lịch"><h2>Lịch và giờ sinh</h2><p>Trụ giờ an theo giờ đồng hồ. Giờ mặt trời thật chỉ để tham khảo.</p>{#if civil}{@const note = lunarCalendarNote({ year: civil.solarYear, month: civil.solarMonth, day: civil.solarDay })}{#if note}<p>{note} Tứ Trụ tính theo tiết khí nên không đổi.</p>{/if}{#if civil.clockHour === 23 && DEFAULT_CONVENTIONS.dayBoundary === 'zi23'}<p>Sinh từ 23:00: trụ ngày tính theo ngày hôm sau, còn dương lịch và âm lịch ghi theo ngày đồng hồ.</p>{/if}{/if}
      <dl class="calendar-facts">{#if civil}<dt>Dương lịch</dt><dd>{civil.solarDay}/{civil.solarMonth}/{civil.solarYear}</dd><dt>Âm lịch</dt><dd>{civil.lunarDay}/{civil.lunarMonth}/{civil.lunarYear}{civil.lunarLeap ? ' nhuận' : ''}</dd><dt>Tiết khí</dt><dd>{civil.jieqi}</dd><dt>Giờ đồng hồ</dt><dd>{#if snapshot.approximate}Giờ đại diện · {/if}{String(civil.clockHour).padStart(2,'0')}:{String(civil.clockMinute).padStart(2,'0')}, giờ {civil.hourBranch}, {snapshot.profile.explicitOffset ? 'UTC' + snapshot.profile.explicitOffset : 'UTC+' + snapshot.profile.timezone}</dd>{/if}<dt>Giờ mặt trời thật</dt><dd>{#if snapshot.approximate}Giờ đại diện · {/if}{trueSolarLabel(chart.metadata.trueSolarTime, chart.longitude)} {snapshot.profile.longitude == null ? '(kinh độ mặc định)' : '(kinh độ đã nhập)'}</dd><dt>Lập Xuân</dt><dd>{zonedLabel(chart.metadata.liChunDate, offsetMinutes(snapshot.profile) / 60)}</dd></dl>
      <details><summary>Quy ước tính</summary><p>Quy ước hiện hành: giờ dân sự, khởi vận theo ngày quy đổi. Thời điểm tính (UTC): {utcInstant(snapshot.instant)}{snapshot.approximate ? " (giờ đại diện)" : ""}.{chart.metadata.equationOfTimeMinutes != null ? ` Phương trình thời gian ${chart.metadata.equationOfTimeMinutes.toFixed(1)} phút.` : ''}</p><p>Ranh ngày {DEFAULT_CONVENTIONS.dayBoundary} · Tý sớm/muộn {DEFAULT_CONVENTIONS.earlyLateZi ? 'có' : 'không'} · hiệu chỉnh phương trình thời gian {DEFAULT_CONVENTIONS.useEquationOfTime ? 'có' : 'không'} · Trường Sinh {DEFAULT_CONVENTIONS.lifeStageMode} · can âm đi nghịch {DEFAULT_CONVENTIONS.yinLifeStageReverse ? 'có' : 'không'} · Quý Nhân {DEFAULT_CONVENTIONS.quyNhanVariant} · Thần Sát {DEFAULT_CONVENTIONS.thanSatBase} · tuổi lưu niên {DEFAULT_CONVENTIONS.annualAgeMethod}.</p></details></section>
    <section class="bazi-card" aria-label="Thông tin bổ sung"><h2>Thông tin bổ sung</h2><p>Không Vong: {chart.voids.join(' · ')}</p>{#each [chart.derived.conception, chart.derived.lifePalace] as derived}<h3>{derived.name}</h3><p>{derived.pillar.stem} {derived.pillar.branch} · {derived.nayin}</p><ul>{#each derived.stars as star}<li>{star.name} · {starSourceLabels[star.sourceType]}</li>{:else}<li>Không có Thần Sát</li>{/each}</ul>{/each}</section>
    </div>
    <Luck {chart} approximate={snapshot.approximate} candidate={snapshot.candidate} bind:luck={selectedLuck} bind:year={selectedYear}/>
  {/if}
  <a class="full-version" href="/legacy/bat-tu" rel="external" data-sveltekit-reload>Mở phiên bản Bát Tự trước đây, nhập lại thông tin sinh</a>
</main>
{#if exporting && snapshot}<div class="export-holder" data-theme={capturedTheme} aria-hidden="true"><div class="bazi-export-frame" bind:this={exportElement}><ExportChart {snapshot}/></div></div>{/if}
