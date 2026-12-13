<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { buildBaziText } from '@/lib/bazi/bazi-text';
  import { DEFAULT_CONVENTIONS } from '@/lib/bazi/conventions';
  import PageHeader from '../../lib/components/layout/PageHeader.svelte';
  import Profile from '../../lib/features/bazi/Profile.svelte';
  import Pillars, { type PillarKey } from '../../lib/features/bazi/Pillars.svelte';
  import Elements from '../../lib/features/bazi/Elements.svelte';
  import Luck from '../../lib/features/bazi/Luck.svelte';
  import ExportChart from '../../lib/features/bazi/ExportChart.svelte';
  import { calculateProfile, currentLuckIndex, defaultProfile, profileInstant, type BaziSnapshot } from '../../lib/features/bazi/calculation';
  import { hasDraftChanges, recallBazi, rememberBazi } from '../../lib/features/bazi/memory';
  import { utcInstant, starSourceLabels } from '../../lib/features/bazi/presentation';
  import { renderChartPng } from '../../lib/export/chart-png';
  import '../../styles/bazi.css';
  let draft = $state(defaultProfile());
  let snapshot: BaziSnapshot | null = $state.raw(null);
  let selected: PillarKey = $state('day');
  let selectedLuck: number | null = $state(null);
  let selectedYear: number | null = $state(null);
  let ready = $state(false);
  let error = $state('');
  let feedback = $state('');
  let exporting = $state(false);
  let exportTheme: 'dark' | 'light' = $state('dark');
  let exportElement: HTMLDivElement = $state()!;
  let dirty = $derived(hasDraftChanges(draft, (snapshot as BaziSnapshot | null)?.profile ?? null));
  onMount(() => {
    const saved = recallBazi();
    if (saved) {
      draft = { ...saved.draft }; selected = saved.pillar; selectedLuck = saved.luck; selectedYear = saved.year;
      if (saved.generated) { try { snapshot = calculateProfile(saved.generated); } catch { error = 'Không thể khôi phục lá số.'; } }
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
      error = ''; feedback = '';
    } catch { error = 'Không thể lập lá số. Vui lòng kiểm tra thông tin sinh.'; }
  }
  function downloadText() {
    if (!snapshot) return;
    const url = URL.createObjectURL(new Blob([buildBaziText(snapshot.chart)], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'la-so-bat-tu.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); feedback = 'Đã xuất văn bản.';
  }
  async function copyText() {
    if (!snapshot) return;
    try { await navigator.clipboard.writeText(buildBaziText(snapshot.chart)); feedback = 'Đã sao chép lá số.'; }
    catch { feedback = 'Không thể sao chép trên trình duyệt này.'; }
  }
  async function exportPng() {
    if (!snapshot) return;
    exporting = true;
    try {
      await tick();
      await document.fonts.load('400 24px "Bazi CJK"', '甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥');
      const blob = await renderChartPng(exportElement);
      const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'la-so-bat-tu.png'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000); feedback = 'Đã xuất ảnh.';
    } catch { feedback = 'Không thể xuất ảnh. Vui lòng thử lại.'; }
    finally { exporting = false; }
  }
</script>
<svelte:head><title>Lá số Bát Tự — ApexVoid Occult</title></svelte:head>
<main id="main" class="workspace wrap bazi-workspace">
  <PageHeader eyebrow="CELESTIAL ATELIER / 02" title="Lá số" accent="Bát Tự" description="Quan sát Tứ Trụ, Ngũ Hành và các chu kỳ theo thông tin sinh."/>
  <a class="full-version" href="/legacy/bat-tu" rel="external" data-sveltekit-reload> Mở phiên bản Bát Tự trước đây · nhập lại thông tin sinh </a>
  <div class="bazi-layout"><aside class="panel bazi-profile-panel"><details open><summary>Thông tin sinh</summary><Profile bind:draft {ready} generated={!!snapshot} ongenerate={generate}/></details></aside>
  <div class="bazi-main">{#if error}<p role="alert">{error}</p>{/if}{#if snapshot}
    {#if dirty}<p class="draft-warning" role="status">Hồ sơ đã thay đổi nhưng chưa áp dụng. Lá số và bản xuất dùng thông tin đã lập.</p>{/if}
    <div class="bazi-toolbar"><label>Giao diện ảnh <select bind:value={exportTheme}><option value="dark">Tối</option><option value="light">Sáng</option></select></label><button type="button" onclick={copyText}>Sao chép</button><button type="button" onclick={downloadText}>TXT</button><button type="button" disabled={exporting} onclick={exportPng}>{exporting ? 'Đang xuất…' : 'PNG'}</button></div><p role="status" class="sr-only">{feedback}</p>
    {@const chart = snapshot.chart}{@const civil = chart.metadata.civil}
    <section class="bazi-card" aria-label="Thông tin lịch"><h2>Thông tin lịch</h2>{#if civil}<p>Dương lịch {civil.solarDay}/{civil.solarMonth}/{civil.solarYear} · Âm lịch {civil.lunarDay}/{civil.lunarMonth}/{civil.lunarYear}{civil.lunarLeap ? ' nhuận' : ''} · Tiết khí {civil.jieqi}</p><p>Đồng hồ dân dụng {String(civil.clockHour).padStart(2,'0')}:{String(civil.clockMinute).padStart(2,'0')} · giờ {civil.hourBranch} · UTC+{snapshot.profile.timezone}</p>{/if}<p>Thời điểm tính (UTC): {utcInstant(profileInstant(snapshot.profile))}</p><p>Giờ Mặt Trời thật tham khảo: {utcInstant(chart.metadata.trueSolarTime)} · Kinh độ {chart.longitude}°E (mặc định, chưa chọn nơi sinh).</p><p>Lập Xuân: {utcInstant(chart.metadata.liChunDate)}{chart.metadata.equationOfTimeMinutes != null ? ` · Phương trình thời gian ${chart.metadata.equationOfTimeMinutes.toFixed(1)} phút` : ''}</p>
    <details><summary>Quy ước tính</summary><p>Ranh ngày {DEFAULT_CONVENTIONS.dayBoundary} · Tý sớm/muộn {DEFAULT_CONVENTIONS.earlyLateZi ? 'có' : 'không'} · hiệu chỉnh phương trình thời gian {DEFAULT_CONVENTIONS.useEquationOfTime ? 'có' : 'không'} · Trường Sinh {DEFAULT_CONVENTIONS.lifeStageMode} · can âm đi nghịch {DEFAULT_CONVENTIONS.yinLifeStageReverse ? 'có' : 'không'} · Quý Nhân {DEFAULT_CONVENTIONS.quyNhanVariant} · Thần Sát {DEFAULT_CONVENTIONS.thanSatBase} · tuổi lưu niên {DEFAULT_CONVENTIONS.annualAgeMethod}.</p></details></section>
    <Pillars {chart} bind:selected/><Elements strength={snapshot.strength} yongShen={snapshot.yongShen}/>
    <section class="bazi-card" aria-label="Thông tin bổ sung"><h2>Thông tin bổ sung</h2><p>Không Vong: {chart.voids.join(' · ')}</p>{#each [chart.derived.conception, chart.derived.lifePalace] as derived}<h3>{derived.name}</h3><p>{derived.pillar.stem} {derived.pillar.branch} · {derived.nayin}</p><ul>{#each derived.stars as star}<li>{star.name} · {starSourceLabels[star.sourceType]}</li>{:else}<li>Không có Thần Sát</li>{/each}</ul>{/each}</section>
    <Luck {chart} bind:luck={selectedLuck} bind:year={selectedYear}/>
  {:else}<section class="bazi-card bazi-empty"><h2>Lá số đang chờ được mở</h2><p>Nhập thông tin sinh và chọn Lập lá số.</p></section>{/if}</div></div>
</main>
{#if exporting && snapshot}<div class="export-holder" data-theme={exportTheme} aria-hidden="true"><div class="bazi-export-frame" bind:this={exportElement}><ExportChart {snapshot}/></div></div>{/if}
