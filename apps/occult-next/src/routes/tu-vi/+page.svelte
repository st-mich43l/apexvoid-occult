<script lang="ts">
 import { Dialog } from 'bits-ui';
 import { onMount, tick } from 'svelte';
 import { Download, SlidersHorizontal, PanelRight, X, ArrowRight, ArrowUpRight, ChevronDown } from '@lucide/svelte';
 import { fade } from 'svelte/transition';
 import type { BirthInput, ChartData, ChartPhiFlow, School } from '@/types/chart';
 import { chartView, makeChart } from '../../lib/adapters/chart';
 import ChartGrid from '../../lib/components/ChartGrid.svelte';
 import PalaceInspector from '../../lib/components/PalaceInspector.svelte';
 import ProfileForm from '../../lib/features/ziwei/profile/ProfileForm.svelte';
 import ExportChart from '../../lib/components/ExportChart.svelte';
 import ChartLegend from '../../lib/components/ChartLegend.svelte';
 import PageHeader from '../../lib/components/layout/PageHeader.svelte';
 import { EXTERNAL_LINK, FULL_TU_VI } from '../../lib/navigation/registry';
 import { warmChartFonts } from '../../lib/fonts/warm-chart-fonts';
 import { renderChartPng } from '../../lib/export/chart-png';
 import { hasUnappliedChanges, normalizeDraft, recallWorkspace, rememberWorkspace } from '../../lib/chart/workspace-memory';
 import { buildChartText, calculateForAnnualYear } from '@/lib/ziwei/chart';
 import { parseAnnualYear } from '@/lib/ziwei/calculation-input';
 import { buildStaticFrame } from '@/lib/ziwei/analysis/frame';
 import ChartMetadata from '../../lib/components/ChartMetadata.svelte';
 import MajorFortune from '../../lib/features/ziwei/analysis/MajorFortune.svelte';
 import MonthlyFlow from '../../lib/features/ziwei/analysis/MonthlyFlow.svelte';
 import Assistant from '../../lib/features/ziwei/assistant/Assistant.svelte';
 import Radar from '../../lib/features/ziwei/visualization/Radar.svelte';
 import AnnualDetail from '../../lib/features/ziwei/analysis/AnnualDetail.svelte';
 import { AnalysisCache } from '../../lib/features/ziwei/analysis/analysis-cache';
 import { renderExplanationKey } from '@/components/ziwei/analysis/explanation-renderer';
 import type { AnnualAxesResult } from '@/lib/ziwei/analysis/modules/annual-axes';
 import type { AnnualAxisDomain } from '@/lib/ziwei/analysis/contracts/annual-axes';
 import type { AnalyzeAllPalacesResult } from '@/lib/ziwei/analysis/modules/palace-overview/analyze-all-palaces';
 import { ANNUAL_AXIS_DOMAIN_ORDER, ANNUAL_AXIS_LABEL_VI, ANNUAL_AXIS_BAND_LABEL_VI } from '@/components/ziwei/annual-axes/labels';
 let input: BirthInput = $state({ solarDate: '1991-09-21', birthHour: 'Dậu', gender: 'female', timezone: '7', annualYear: String(new Date().getFullYear()), flowBase: 'luu-nien' });
 let school: School = $state('nam-phai');
 let profileContext = $state({ name: '', occupation: '', relationship: '' });
 let resultSchool: School = $state('nam-phai');
 let chart: ChartData | null = $state(null);
 let generatedInput: BirthInput | null = $state(null);
 let feedback = $state('');
 let yearDraft = $state('');
 let showRelations = $state(false);
 let showPhi = $state(true);
 let selectedPhi: ChartPhiFlow | null = $state(null);
 let temporalLayer: 'natal' | 'major' | 'annual' | 'small' | 'month' = $state('natal');
 let selectedMonth: number | null = $state(null);
 let selectedMajor: number | null = $state(null);
 let showTransformations = $state(true);
 let showAnnualStars = $state(true);
 let selected = $state(0);
 let mode: 'overview' | 'reading' = $state('overview');
 let formOpen = $state(true);
 let inspectorOpen = $state(false);
 let mobileAssistant = $state(false);
 let assistantOpen = $state(false);
 let previousFocus: HTMLElement | null = null;
 let availability: Array<{module: string; status: 'available'; version: string} | {module: string; status: 'unavailable'}> = $state([]);
 let availabilityLoading = $state(false);
 let availabilityRequest = 0;
 let analysisRequest = 0;
 const analysisCache = new AnalysisCache<AnnualAxesResult>();
 let annualResult: AnnualAxesResult | null = $state(null);
 let selectedAxis: AnnualAxisDomain | null = $state(null);
 let palaceResult: AnalyzeAllPalacesResult | null = $state(null);
 let analysisLoading = $state(false);
 let analysisError = $state('');
 type AnalysisModule = 'palace-overview' | 'annual-axes' | 'major-fortune' | 'monthly-flow';
 let activeAnalysis: AnalysisModule | null = $state(null);
 let pendingAnalysis: AnalysisModule | null = null;
 let showMajor = $state(false);
 let showMonthly = $state(false);
 let error = $state('');
 let ready = $state(false);
 let detailsOpen = $state(true);
 let chartWorkspace: HTMLElement = $state()!;
 let toolbarMoreMenu: HTMLDetailsElement = $state()!;
 let viewMode: 'fit' | 'actual' = $state('fit');
 let zoomPercent = $state(100);
 let fullscreen = $state(false);
 let immersiveFallback = $state(false);
 let analysisOpen = $state(false);
 let analysisCloseButton: HTMLButtonElement = $state()!;
 let assistantCloseButton: HTMLButtonElement = $state()!;
 let profileToggle: HTMLButtonElement = $state()!;
 onMount(() => {
   ready = true;
   const media = window.matchMedia('(max-width: 600px), (max-height: 500px)');
   const updateMobile = () => { mobileAssistant = media.matches; assistantOpen = false; };
   updateMobile(); media.addEventListener('change', updateMobile);
   const sidebarMedia = window.matchMedia('(max-width: 1000px)');
   const syncSidebar = () => {
     const options = chartWorkspace?.querySelector<HTMLDetailsElement>('.workspace-options');
     if (!options) return;
     if (sidebarMedia.matches) options.removeAttribute('open');
     else options.setAttribute('open', '');
   };
   syncSidebar(); sidebarMedia.addEventListener('change', syncSidebar);
   warmChartFonts();
   const syncFullscreen = () => {
     fullscreen = document.fullscreenElement === chartWorkspace;
     document.body.classList.toggle('chart-immersive', fullscreen || immersiveFallback);
   };
   const exitFallbackOnEscape = (event: KeyboardEvent) => {
     if (event.key !== 'Escape') return;
     if (analysisOpen) void closeDrawer('analysis');
     else if (assistantOpen) void closeDrawer('assistant');
     else if (formOpen && chart) void closeProfile();
     else if (fullscreen && document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
     else if (immersiveFallback) { immersiveFallback = false; document.body.classList.remove('chart-immersive'); }
     else {
       const menu = chartWorkspace?.querySelector<HTMLDetailsElement>('.toolbar-more[open]');
       if (menu) { menu.open = false; menu.querySelector<HTMLElement>('summary')?.focus(); }
     }
   };
   document.addEventListener('fullscreenchange', syncFullscreen);
   document.addEventListener('keydown', exitFallbackOnEscape);
   const saved = recallWorkspace();
   if (saved) {
     input = { ...saved.input };
     school = saved.school;
     profileContext = { ...saved.context ?? { name: '', occupation: '', relationship: '' } };
     mode = saved.mode;
     pendingAnalysis = saved.analysisModule ?? null;
     if (saved.generated) {
       try {
         chart = makeChart(saved.generated.input, saved.generated.school);
         formOpen = false;
         generatedInput = { ...saved.generated.input };
         resultSchool = saved.generated.school;
         yearDraft = String(chart.annualYear);
         selected = saved.selected;
         loadAvailability(resultSchool);
       } catch { error = 'Không thể khôi phục lá số trước đó.'; }
     }
   }
   return () => { media.removeEventListener('change', updateMobile); sidebarMedia.removeEventListener('change', syncSidebar); document.removeEventListener('fullscreenchange', syncFullscreen); document.removeEventListener('keydown', exitFallbackOnEscape); document.body.classList.remove('chart-immersive'); rememberWorkspace({ input: normalizeDraft($state.snapshot(input)), school, context: $state.snapshot(profileContext), analysisModule: activeAnalysis, generated: chart && generatedInput ? { input: { ...generatedInput }, school: resultSchool } : null, selected, mode }); analysisCache.reset(); analysisRequest++; availabilityRequest++; };
 });
 $effect(() => {
   if (!chart || typeof window === 'undefined' || window.innerWidth > 1000) return;
   chartWorkspace?.querySelector<HTMLDetailsElement>('.workspace-options')?.removeAttribute('open');
 });
 let exporting = $state(false);
 let exportTheme: 'light' | 'dark' = $state('dark');
 let exportElement: HTMLDivElement = $state()!;
 let views = $derived(chart ? chartView(chart, resultSchool) : []);
 let displayViews = $derived(views.map(view => ({ ...view, stars: view.stars.filter(star => (showTransformations || !(star.fact.source ?? '').endsWith('-mutagen')) && (showAnnualStars || !star.annual)) })));
 let dirty = $derived(hasUnappliedChanges(input, school, generatedInput ? { input: generatedInput, school: resultSchool } : null));
 let current = $derived(displayViews.find(v => v.palace.index === selected) ?? displayViews[0]);
 let temporalPalaces = $derived.by(() => {
   if (!chart) return [];
   if (temporalLayer === 'major') return selectedMajor != null ? [selectedMajor] : chart.majorFortunePalace ? [chart.majorFortunePalace.index] : [];
   if (temporalLayer === 'annual') return [chart.annualHeadPalace?.index, chart.taiTuePalace?.index].filter((i): i is number => i !== undefined);
   if (temporalLayer === 'small') return chart.smallLimitPalace ? [chart.smallLimitPalace.index] : [];
   if (temporalLayer === 'month') return (chart.monthlyPalaces ?? []).filter(m => m.month === selectedMonth).map(m => m.palace.index);
   return [];
 });
 let frame = $derived(chart ? buildStaticFrame(chart, selected, { geometry: { focus: 1, opposite: 1, trine: 1 } }) : null);
 let relationshipGeometry = $derived.by(() => {
   const focus = frame?.nodes.find(node => node.role === 'focus');
   if (!focus || !frame) return [];
   return [{ branch: focus.palaceBranch, targets: frame.nodes.filter(node => node.role !== 'focus').map(node => ({ branch: node.palaceBranch, role: node.role })) }];
 });
 let orderedPalaceResults = $derived.by(() => {
   const result = palaceResult as AnalyzeAllPalacesResult | null;
   const menhIndex = chart?.menhIndex;
   if (!result || menhIndex === undefined || !chart) return [];
   const byBranch = chart.palaces.map(p => result.results.find(r => r.palaceIndex === p.index)).filter((r): r is typeof result.results[number] => !!r);
   const offset = byBranch.findIndex(r => r.palaceName === 'Mệnh');
   return offset > 0 ? [...byBranch.slice(offset), ...byBranch.slice(0, offset)] : byBranch;
 });
 const moduleLabels = { 'palace-overview': 'Cấu trúc 12 cung', 'annual-axes': 'Sáu trục khí vận', 'major-fortune': 'Đại Vận', 'monthly-flow': 'Lưu Nguyệt' } as const;
 const palaceBandLabels = { low: 'Cẩn trọng', guarded: 'Cẩn trọng', balanced: 'Cân bằng', supportive: 'Thuận lợi', strong: 'Mạnh' } as const;
 function loadAvailability(selectedSchool: School) {
   availability = []; availabilityLoading = true; const request = ++availabilityRequest;
   void import('../../lib/adapters/availability').then(({analysisAvailability}) => { if (request === availabilityRequest) { availability = analysisAvailability(selectedSchool); if (pendingAnalysis) { const module = pendingAnalysis; pendingAnalysis = null; openAnalysis(module); } } }).catch(() => { if (request === availabilityRequest) error = 'Không thể kiểm tra trạng thái phân tích.'; }).finally(() => { if (request === availabilityRequest) availabilityLoading = false; });
 }
 function resetAnalysis() { analysisCache.reset(); activeAnalysis = null; pendingAnalysis = null; selectedPhi = null; temporalLayer = 'natal'; selectedMonth = null; selectedMajor = null; showMajor = false; showMonthly = false; analysisRequest++; annualResult = null; palaceResult = null; selectedAxis = null; analysisError = ''; analysisLoading = false; }
 function openAnalysis(kind: AnalysisModule) {
   activeAnalysis = kind;
   if (kind === 'major-fortune') showMajor = true;
   else if (kind === 'monthly-flow') showMonthly = true;
   else if ((kind === 'annual-axes' && !annualResult) || (kind === 'palace-overview' && !palaceResult)) void loadAnalysis(kind);
 }
 function getAnnualResult(): Promise<AnnualAxesResult> {
   if (annualResult) return Promise.resolve(annualResult);
   if (!chart) return Promise.reject(new Error('no chart'));
   const snapshot = chart; const snapshotSchool = resultSchool;
   const gate = availability.find(item => item.module === 'annual-axes');
   if (!gate || gate.status !== 'available') return Promise.reject(new Error('annual analysis unavailable'));
   return analysisCache.getAnnual(async () => {
     const { analyzeAnnualAxes } = await import('@/lib/ziwei/analysis/modules/annual-axes');
     const result = analyzeAnnualAxes(snapshot, { school: snapshotSchool });
     if (result.versions.engineVersion !== gate.version) throw new Error('invalid annual analysis version');
     return result;
   }).then(result => { annualResult = result; return result; });
 }
 async function loadAnalysis(kind: 'annual-axes' | 'palace-overview') {
   if (!chart || analysisLoading) return;
   const state = availability.find(item => item.module === kind);
   if (!state || state.status !== 'available') { analysisError = 'Phân tích này hiện chưa khả dụng.'; return; }
   const snapshot = chart; const snapshotSchool = resultSchool; const request = ++analysisRequest;
   analysisLoading = true; analysisError = '';
   try {
     if (kind === 'annual-axes') {
       const result = await getAnnualResult();
       if (request !== analysisRequest) return;
       if (result.versions.engineVersion !== state.version) throw new Error('analysis version mismatch');
       annualResult = result;
     } else {
       const { analyzeAllPalaces } = await import('@/lib/ziwei/analysis/modules/palace-overview/analyze-all-palaces');
       const result = analyzeAllPalaces(snapshot, { school: snapshotSchool });
       if (request !== analysisRequest) return;
       if (!result.knowledgeValid) throw new Error('invalid knowledge');
       palaceResult = result;
     }
   } catch { if (request === analysisRequest) analysisError = 'Không thể tải phân tích hợp lệ cho lá số này.'; }
   finally { if (request === analysisRequest) analysisLoading = false; }
 }
 function generate() {
   if (exporting) return;
   try {
     const snapshot = normalizeDraft($state.snapshot(input));
     const next = makeChart(snapshot, school);
     chart = next; generatedInput = snapshot; resultSchool = school; selected = next.menhIndex; yearDraft = String(next.annualYear);
     error = ''; feedback = ''; resetAnalysis(); loadAvailability(resultSchool);
     formOpen = false;
   } catch { error = 'Vui lòng kiểm tra ngày sinh, giờ sinh, múi giờ và năm xem hạn.'; }
 }
 function setYear(value: string) {
   if (!chart || !generatedInput || exporting) return;
   try {
     const year = parseAnnualYear(value);
     const next = calculateForAnnualYear(resultSchool, generatedInput, year);
     const draftYearMatches = String(input.annualYear) === generatedInput.annualYear;
     generatedInput = { ...generatedInput, annualYear: String(year) };
     chart = next;
     yearDraft = String(year);
     if (draftYearMatches) input = { ...input, annualYear: String(year) };
     if (!next.palaces.some(p => p.index === selected)) selected = next.menhIndex;
     error = ''; resetAnalysis(); loadAvailability(resultSchool);
   } catch { error = 'Năm xem phải nằm trong khoảng 1900–2100.'; }
 }
 function changeYear(delta: number) { if (chart) setYear(String(chart.annualYear + delta)); }
 async function copyText() {
   if (!chart || !generatedInput) return;
   try { await navigator.clipboard.writeText(buildChartText(chart, resultSchool, generatedInput.gender)); feedback = 'Đã sao chép lá số.'; }
   catch { feedback = 'Không thể sao chép. Vui lòng thử trên trình duyệt hỗ trợ.'; }
 }
 function downloadText() {
   if (!chart || !generatedInput) return;
   const url = URL.createObjectURL(new Blob([buildChartText(chart, resultSchool, generatedInput.gender)], { type: 'text/plain;charset=utf-8' }));
   const link = document.createElement('a'); link.href = url; link.download = 'la-so-tu-vi.txt'; link.click();
   setTimeout(() => URL.revokeObjectURL(url), 1000);
   feedback = 'Đã xuất nội dung lá số.';
 }
 function choose(index: number) { selectedPhi = null; selected = index; previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null; inspectorOpen = true; }
 async function toggleFullscreen() {
   if (fullscreen || immersiveFallback) {
     if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
     immersiveFallback = false;
     document.body.classList.remove('chart-immersive');
     return;
   }
   if (chartWorkspace.requestFullscreen) {
     try { await chartWorkspace.requestFullscreen(); return; } catch { /* use the immersive CSS fallback */ }
   }
   immersiveFallback = true;
   document.body.classList.add('chart-immersive');
 }
 async function openAnalysisDrawer(restoreTarget?: HTMLElement | null) {
   previousFocus = restoreTarget ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
   analysisOpen = true;
   await tick();
   analysisCloseButton?.focus();
 }
 async function openAssistantDrawer(restoreTarget?: HTMLElement | null) {
   previousFocus = restoreTarget ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
   assistantOpen = true;
   await tick();
   assistantCloseButton?.focus();
 }
 function closeToolbarMenu(): HTMLElement | null {
   const summary = toolbarMoreMenu?.querySelector<HTMLElement>('summary') ?? null;
   if (toolbarMoreMenu) toolbarMoreMenu.open = false;
   return summary;
 }
 async function openAnalysisFromToolbar() {
   const restoreTarget = closeToolbarMenu();
   openAnalysis('palace-overview');
   await openAnalysisDrawer(restoreTarget);
 }
 async function openAssistantFromToolbar() {
   const restoreTarget = closeToolbarMenu();
   await openAssistantDrawer(restoreTarget);
 }
 async function closeProfile() {
   formOpen = false;
   await tick();
   profileToggle?.focus();
 }
 async function closeDrawer(drawer: 'analysis' | 'assistant') {
   if (drawer === 'analysis') analysisOpen = false;
   else assistantOpen = false;
   await tick();
   previousFocus?.focus();
 }
 function trapDialogFocus(event: KeyboardEvent) {
   if (event.key !== 'Tab' || !(event.currentTarget instanceof HTMLElement)) return;
   const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]')]
     .filter(element => !element.hasAttribute('hidden'));
   if (!focusable.length) return;
   const first = focusable[0]!;
   const last = focusable.at(-1)!;
   if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
   else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
 }
 function navigatePalace(delta: -1 | 1) {
   const indices = displayViews.map(view => view.palace.index);
   if (!indices.length) return;
   const currentIndex = indices.indexOf(selected);
   choose(indices[(currentIndex + delta + indices.length) % indices.length]!);
 }
 async function exportPng() {
   if (!chart) return;
   exporting = true; error = '';
   try {
     await tick();
     await new Promise<void>((resolve, reject) => {
       const started = performance.now();
       const waitForChart = () => {
         const svg = exportElement.querySelector<SVGSVGElement>('.traditional-chart');
         const bounds = svg?.getBoundingClientRect();
         if (svg && Number(svg.dataset.expectedStars) > 0 && bounds && bounds.width > 0 && bounds.height > 0) resolve();
         else if (performance.now() - started > 10000) reject(new Error('export chart layout did not settle'));
         else requestAnimationFrame(waitForChart);
       };
       waitForChart();
     });
     const blob = await renderChartPng(exportElement);
     const url = URL.createObjectURL(blob); const link = document.createElement('a');
     link.href = url; link.download = 'la-so-tu-vi.png'; link.click();
     setTimeout(() => URL.revokeObjectURL(url), 1000);
   } catch { error = 'Không thể xuất ảnh. Vui lòng thử lại trên trình duyệt khác.'; }
   finally { exporting = false; }
 }
</script>
<svelte:head><title>Lá số Tử Vi — ApexVoid Occult</title></svelte:head>
<main id="main" class="workspace wrap" class:chart-workspace={!!chart} class:immersive={immersiveFallback} bind:this={chartWorkspace}>
 <PageHeader eyebrow="CELESTIAL ATELIER / 01" title="Lá số" accent="Tử Vi" description="Một không gian để quan sát cấu trúc và những mối liên hệ trong lá số.">
  {#snippet actions()}
   <button bind:this={profileToggle} class="outline-button" aria-expanded={formOpen} aria-controls="chart-profile" onclick={async () => { formOpen = !formOpen; if (formOpen) { await tick(); chartWorkspace.querySelector<HTMLElement>('#chart-profile button, #chart-profile input, #chart-profile select')?.focus(); } }}><SlidersHorizontal size={16}/> Hồ sơ <ChevronDown size={14}/></button>
   {#if chart}<button class="outline-button" aria-pressed={fullscreen || immersiveFallback} onclick={toggleFullscreen}>{fullscreen || immersiveFallback ? 'Thoát toàn màn hình' : 'Toàn màn hình'}</button>{/if}
  {/snippet}
 </PageHeader>
 <a class="full-version" href={FULL_TU_VI.href} {...EXTERNAL_LINK}><span><strong>{FULL_TU_VI.label}</strong><small>{FULL_TU_VI.modules} — giao diện hiện tại, nhập lại thông tin sinh.</small></span><ArrowUpRight size={18} aria-hidden="true"/></a>
<div class="workspace-grid" class:form-closed={!formOpen} class:details-closed={!detailsOpen}>
 {#if formOpen}<aside id="chart-profile" class="profile panel" role={chart ? 'dialog' : undefined} aria-modal={chart ? 'true' : undefined} aria-label={chart ? 'Hồ sơ lá số' : undefined} onkeydown={chart ? trapDialogFocus : undefined} transition:fade={{duration:160}}><div class="panel-heading"><span class="eyebrow">01 / THÔNG TIN</span><button type="button" class="profile-drawer-close" aria-label="Đóng hồ sơ" onclick={closeProfile}><X size={18}/></button><h2>Hồ sơ lá số</h2><p>Thông tin được tính trên thiết bị của bạn.</p></div><ProfileForm bind:input bind:school bind:context={profileContext} {ready} generated={!!chart} ongenerate={generate}/><p class="privacy-note">✳ &nbsp; Dữ liệu sinh không được đưa vào đường dẫn.</p></aside>{/if}
 <section class="chart-panel panel" aria-label="Lá số"><div class="chart-header"><div><span class="eyebrow">02 / LÁ SỐ</span><h2>Bản đồ mười hai cung</h2></div><span class="chart-status">{chart ? '● ĐÃ LẬP LÁ SỐ' : '○ CHỜ THÔNG TIN'}</span></div>
 {#if error}<p class="error" role="alert">{error}</p>{/if}<div aria-live="polite" class="sr-only">{chart ? 'Lá số đã được tạo.' : ''}</div>
 {#if chart}
 {#if dirty}<p class="draft-warning" role="status">Hồ sơ đã thay đổi nhưng chưa áp dụng. Lá số và bản xuất vẫn dùng thông tin đã lập.</p>{/if}
 <details open class="workspace-options"><summary>Lớp thời gian, năm &amp; bộ lọc</summary><div class="workspace-options-content"><div class="year-control" aria-label="Năm xem hạn"><button type="button" onclick={() => changeYear(-1)} disabled={exporting || chart.annualYear <= 1900} aria-label="Năm trước">‹</button><strong>Năm {chart.annualYear} · {chart.annualStem} {chart.annualBranch} · {chart.nominalAge} tuổi</strong><button type="button" onclick={() => changeYear(1)} disabled={exporting || chart.annualYear >= 2100} aria-label="Năm sau">›</button></div>
 <form class="year-control" onsubmit={(event) => { event.preventDefault(); setYear(String(yearDraft)); }}><label>Chọn năm <input type="number" min="1900" max="2100" bind:value={yearDraft} required /></label><button type="submit" disabled={exporting}>Xem năm</button></form>
 <div class="chart-control-groups">
 <div class="temporal-control" role="group" aria-label="Lớp thời gian"><span class="control-group-label">Lớp thời gian</span>
  <button type="button" aria-pressed={temporalLayer === 'natal'} onclick={() => temporalLayer = 'natal'}>Bản mệnh</button>
  <button type="button" aria-pressed={temporalLayer === 'major'} disabled={!chart.majorFortunePalace} onclick={() => temporalLayer = 'major'}>Đại Vận</button>
  <button type="button" aria-pressed={temporalLayer === 'annual'} disabled={!chart.annualHeadPalace && !chart.taiTuePalace} onclick={() => temporalLayer = 'annual'}>Lưu Niên</button>
  <button type="button" aria-pressed={temporalLayer === 'small'} disabled={!chart.smallLimitPalace} onclick={() => temporalLayer = 'small'}>Tiểu Hạn</button>
  <button type="button" aria-pressed={temporalLayer === 'month'} disabled={!chart.monthlyPalaces?.length} onclick={() => {temporalLayer = 'month'; selectedMonth ??= chart?.monthlyPalaces?.[0]?.month ?? null;}}>Lưu Nguyệt</button>
 </div>
 <div class="chart-control-switches" role="group" aria-label="Bộ lọc sao thời gian"><label class="chart-switch"><input type="checkbox" bind:checked={showAnnualStars}/> <span>Sao Lưu niên</span></label></div>
 {#if temporalLayer === 'major'}<p class="relationship-control">Đại Vận đang hoạt động: {chart.majorFortunePalace?.name ?? 'Chưa có dữ liệu'}.</p><div class="temporal-control">{#each [...chart.palaces].filter(p => p.majorFortune).sort((a,b) => (a.majorFortune?.start ?? 0) - (b.majorFortune?.start ?? 0)) as palace}<button type="button" aria-pressed={(selectedMajor ?? chart.majorFortunePalace?.index) === palace.index} onclick={() => { selectedMajor = palace.index; choose(palace.index); }}>{palace.majorFortune?.start}–{palace.majorFortune?.end} · {palace.name}{palace.majorFortune?.active ? ' · Hiện hành' : ''}</button>{/each}</div>{/if}
 {#if temporalLayer === 'annual'}<p class="relationship-control">Lưu niên đại vận: {chart.annualHeadPalace?.name ?? 'Không có dữ liệu'} · Lưu Thái Tuế: {chart.taiTuePalace?.name ?? 'Không có dữ liệu'}</p>{/if}
 {#if temporalLayer === 'small'}<p class="relationship-control">Tiểu Hạn: {chart.smallLimitPalace?.name ?? 'Không có dữ liệu'}</p>{/if}
 {#if temporalLayer === 'month'}<div class="temporal-control">{#each chart.monthlyPalaces ?? [] as month}<button type="button" aria-pressed={selectedMonth === month.month} onclick={() => { selectedMonth = month.month; selected = month.palace.index; }}>Tháng {month.month} · {month.palace.name}</button>{/each}</div><p class="relationship-control">Vị trí cung tháng; không phải Can Chi lịch của tháng.</p>{/if}
 </div>
 <div class="chart-control-groups secondary-controls">
 <div class="chart-control-switches" role="group" aria-label="Mối liên hệ"><button class="outline-button" type="button" aria-pressed={showRelations} onclick={() => showRelations = !showRelations}>Tam phương tứ chính · {showRelations ? 'Bật' : 'Tắt'}</button></div>
 <div class="chart-control-switches" role="group" aria-label="Tứ Hóa và Phi Hóa"><label class="chart-switch"><input type="checkbox" bind:checked={showTransformations}/> <span>Tứ Hóa</span></label><label class="chart-switch"><input type="checkbox" bind:checked={showPhi}/> <span>Phi Hóa</span></label></div>
 </div>
 {#if showRelations && frame}<p class="relationship-control">{#each frame.nodes.filter(node => node.role !== 'focus') as node}{node.role === 'opposite' ? 'Xung chiếu' : 'Tam hợp'}: {node.palaceName} ({node.palaceBranch}) · {/each}</p>{/if}
 {#if showTransformations}<details class="transformation-details"><summary>Tứ Hóa theo nguồn</summary>
   {#each [{label: 'Bản mệnh', records: chart.natalMutagens}, {label: 'Lưu niên', records: chart.annualMutagens}, {label: 'Đại Vận', records: chart.majorMutagens}] as group}
     <h4>{group.label}</h4><ul>{#each group.records ?? [] as record}<li>{record.mutagen} · {record.starName} → {record.palace?.name ?? 'Chưa có đích'}</li>{:else}<li>Không có dữ liệu</li>{/each}</ul>
   {/each}
 </details>{/if}
 {#if showPhi && selectedPhi}<p class="relationship-control" role="status">Phi {selectedPhi.mutagen} · {selectedPhi.starName}: {selectedPhi.source.name} → {selectedPhi.target?.name ?? 'Chưa có đích'}{selectedPhi.self ? ' · Tự hóa' : ''}</p>{/if}</div></details>
 <div class="chart-toolbar"><div class="mode-control" role="group" aria-label="Cách xem"><button type="button" aria-pressed={mode === 'overview'} class:active={mode === 'overview'} onclick={() => mode = 'overview'}>Tổng quan</button><button type="button" aria-pressed={mode === 'reading'} class:active={mode === 'reading'} onclick={() => mode = 'reading'}>Đọc từng cung</button></div><div class="toolbar-actions"><label><span class="sr-only">Giao diện ảnh xuất</span><select bind:value={exportTheme}><option value="dark">Ảnh tối</option><option value="light">Ảnh sáng</option></select></label><button type="button" onclick={exportPng} disabled={exporting}><Download size={15}/> {exporting ? 'Đang xuất…' : 'PNG'}</button><button type="button" onclick={() => viewMode = viewMode === 'fit' ? 'actual' : 'fit'} aria-pressed={viewMode === 'actual'}>{viewMode === 'fit' ? 'Kích thước tự nhiên' : 'Vừa màn hình'}</button><label class="zoom-control"><span>Thu phóng</span><input aria-label="Thu phóng lá số" type="range" min="75" max="250" step="25" bind:value={zoomPercent}/><output>{zoomPercent}%</output></label><details bind:this={toolbarMoreMenu} class="toolbar-more"><summary>Thêm</summary><div class="toolbar-more-menu"><button type="button" onclick={openAnalysisFromToolbar}>Phân tích</button><button type="button" onclick={openAssistantFromToolbar}>Luận giải AI</button><button type="button" onclick={() => { closeToolbarMenu(); downloadText(); }}>Tải TXT</button><button type="button" onclick={() => { closeToolbarMenu(); copyText(); }}>Sao chép</button></div></details></div></div>
 <p class="sr-only" role="status">{feedback}</p>
 {#if mode === 'overview'}
 <ChartGrid views={displayViews} {selected} onselect={choose} school={resultSchool} {chart} showPhi={showPhi} showAnnual={showAnnualStars} showTransformations={showTransformations} phiSource={showPhi ? selectedPhi?.source.index ?? null : null} phiTarget={showPhi ? selectedPhi?.target?.index ?? null : null} temporal={temporalPalaces} viewMode={viewMode} {zoomPercent} relationships={showRelations ? relationshipGeometry : []}/><ChartLegend/><p class="chart-hint">Chọn một cung để xem đầy đủ sao và thông tin.</p>
 {:else}<div class="reading-mode"><ChartMetadata {chart} school={resultSchool}/><div class="reading-list">{#each displayViews as view}<button class:active={view.palace.index === selected} onclick={() => choose(view.palace.index)}>{view.palace.name}<span>{view.palace.branch}</span></button>{/each}</div>{#if current}<PalaceInspector view={current} {showPhi} onPhi={(flow) => selectedPhi = flow}/>{/if}</div>{/if}
 {:else}<div class="empty-chart"><div class="empty-symbol">✳</div><span class="eyebrow">MỘT KHỞI ĐẦU MỚI</span><h3>Lá số của bạn<br/><em>đang chờ được mở.</em></h3><p>Nhập thông tin sinh để bắt đầu khám phá.</p><button class="text-link" onclick={() => formOpen = true}>Mở hồ sơ <ArrowRight size={16}/></button></div>{/if}</section>
 {#if detailsOpen}<aside class="inspector panel"><span class="eyebrow">03 / CHI TIẾT</span>{#if current}<PalaceInspector view={current} {showPhi} onPhi={(flow) => selectedPhi = flow}/>{:else}<div class="inspector-empty"><span>✧</span><p>Chọn một cung trên lá số để xem thông tin chi tiết.</p></div>{/if}</aside>{/if}
</div>{#if chart}<div class="drawer-backdrop analysis-backdrop" class:open={analysisOpen} hidden={!analysisOpen}><dialog open class="availability panel analysis-drawer" aria-modal="true" aria-label="Phân tích lá số" onkeydown={trapDialogFocus}><header class="dialog-bar"><strong>Phân tích lá số</strong><button bind:this={analysisCloseButton} class="icon-button" aria-label="Đóng phân tích" onclick={() => closeDrawer('analysis')}><X size={20}/></button></header><span class="eyebrow">PHÂN TÍCH / TRẠNG THÁI HIỆN CÓ</span><div class="availability-status">{#if availabilityLoading}<span>Đang kiểm tra trạng thái…</span>{/if}{#each availability as item}<span>{moduleLabels[item.module as keyof typeof moduleLabels]} · {item.status === 'available' ? `Có sẵn (${item.version})` : 'Chưa có sẵn'}</span>{/each}</div>
 <p>Lá số đã lập · {resultSchool === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'} · Năm {chart.annualYear}</p><p>Phân tích cấu trúc thử nghiệm; không phải dự đoán đã được hiệu chỉnh.</p>
 <div class="analysis-actions"><button class="outline-button" type="button" disabled={analysisLoading || availability.find(item => item.module === 'palace-overview')?.status !== 'available'} aria-pressed={activeAnalysis === 'palace-overview'} onclick={() => openAnalysis('palace-overview')}>Xem tổng quan cung</button><button class="outline-button" type="button" disabled={analysisLoading || availability.find(item => item.module === 'annual-axes')?.status !== 'available'} aria-pressed={activeAnalysis === 'annual-axes'} onclick={() => openAnalysis('annual-axes')}>Xem sáu trục năm</button><button class="outline-button" type="button" disabled={availability.find(item => item.module === 'major-fortune')?.status !== 'available'} aria-pressed={activeAnalysis === 'major-fortune'} onclick={() => openAnalysis('major-fortune')}>Xem Đại Vận</button><button class="outline-button" type="button" disabled={resultSchool === 'nam-phai' && availability.find(item => item.module === 'monthly-flow')?.status !== 'available'} aria-pressed={activeAnalysis === 'monthly-flow'} onclick={() => openAnalysis('monthly-flow')}>Xem Lưu Nguyệt</button></div>
 {#if showMajor}<div hidden={activeAnalysis !== 'major-fortune'}><MajorFortune {chart} school={resultSchool}/></div>{/if}
 {#if showMonthly && generatedInput}<div hidden={activeAnalysis !== 'monthly-flow'}><MonthlyFlow {chart} school={resultSchool} timezone={Number(generatedInput.timezone)} getAnnual={getAnnualResult}/></div>{/if}
 {#if analysisLoading}<p role="status">Đang tải phân tích…</p>{/if}{#if analysisError}<p role="alert">{analysisError}</p>{/if}
 {#if palaceResult && activeAnalysis === 'palace-overview'}<section aria-label="Tổng quan cung thử nghiệm"><h3>Tổng quan cung · thử nghiệm</h3><p>Điểm cấu trúc đóng băng; chưa được hiệu chỉnh theo dữ liệu chuyên gia.</p><Radar scores={orderedPalaceResults.map(result => result.score)} labels={orderedPalaceResults.map(result => result.palaceName)}/><div class="analysis-list">{#each orderedPalaceResults as result}<button type="button" class="outline-button" onclick={() => choose(result.palaceIndex)}>{result.palaceName} · {result.score.toFixed(1)} · {palaceBandLabels[result.band]}</button>{/each}</div>{#if orderedPalaceResults.find(result => result.palaceIndex === selected)}{@const selectedResult = orderedPalaceResults.find(result => result.palaceIndex === selected)!}<p>{selectedResult.palaceName}: {selectedResult.score.toFixed(1)} · {palaceBandLabels[selectedResult.band]}</p><ul>{#each [...selectedResult.topSupportDrivers, ...selectedResult.topPressureDrivers] as evidence}<li>{renderExplanationKey(evidence.explanationKey, evidence.label)} · {evidence.palaceName}</li>{/each}</ul><details><summary>Toàn bộ bằng chứng</summary><ul>{#each selectedResult.allEvidence as evidence}<li>{renderExplanationKey(evidence.explanationKey, evidence.label)} · {evidence.palaceName}</li>{/each}</ul></details>{/if}</section>{/if}
 {#if annualResult && activeAnalysis === 'annual-axes'}<section aria-label="Sáu trục năm"><h3>Sáu trục năm {annualResult.annualYear} · {annualResult.versions.engineVersion}</h3>{#if annualResult.releaseStage === 'experimental'}<p>Mô hình thử nghiệm, chưa hiệu chỉnh.</p>{/if}<Radar scores={ANNUAL_AXIS_DOMAIN_ORDER.map(domain => annualResult!.axes[domain].status === 'unavailable' ? null : annualResult!.axes[domain].score)} labels={ANNUAL_AXIS_DOMAIN_ORDER.map(domain => ANNUAL_AXIS_LABEL_VI[domain])}/><div class="analysis-list">{#each ANNUAL_AXIS_DOMAIN_ORDER as domain}{@const axis = annualResult.axes[domain]}<button type="button" class="outline-button" aria-pressed={selectedAxis === domain} onclick={() => selectedAxis = selectedAxis === domain ? null : domain}>{ANNUAL_AXIS_LABEL_VI[domain]} · {axis.status === 'unavailable' ? 'Chưa đủ dữ liệu' : `${axis.score.toFixed(1)} · ${ANNUAL_AXIS_BAND_LABEL_VI[axis.band]}${axis.status === 'partial-data' ? ' · một phần' : ''}`}</button>{/each}</div>{#if selectedAxis}<AnnualDetail axis={annualResult.axes[selectedAxis]} domain={selectedAxis}/>{/if}</section>{/if}
 <p>Các chi tiết đang chuyển đổi vẫn có trong <a class="inline-link" href={FULL_TU_VI.href} {...EXTERNAL_LINK}>{FULL_TU_VI.label.toLowerCase()}</a>.</p></dialog></div>{#if generatedInput}<div class="drawer-backdrop assistant-backdrop" class:open={assistantOpen} hidden={!assistantOpen}><dialog open class="assistant-drawer dialog-content" aria-modal="true" aria-label="Trợ lý Tử Vi" onkeydown={trapDialogFocus}><div class="dialog-bar"><strong>Luận giải AI</strong><button bind:this={assistantCloseButton} class="icon-button" aria-label="Đóng trợ lý" onclick={() => closeDrawer('assistant')}><X size={20}/></button></div><Assistant {chart} input={generatedInput} school={resultSchool} profile={profileContext}/></dialog></div>{/if}{/if}<div class="workspace-foot"><span>✳ &nbsp; GIAO DIỆN MỚI · ĐANG CHUYỂN ĐỔI</span><p>Thông tin lá số được tính bởi bộ máy hiện có.</p></div></main>
<Dialog.Root bind:open={inspectorOpen}><Dialog.Portal><Dialog.Overlay class="dialog-overlay"/><Dialog.Content class="dialog-content" onCloseAutoFocus={(event) => { event.preventDefault(); requestAnimationFrame(() => chartWorkspace.querySelector<HTMLElement>(`.traditional-palace[data-palace-index="${selected}"]`)?.focus()); }}><div class="dialog-bar"><Dialog.Title>Chi tiết cung · {current?.palace.name ?? ''}</Dialog.Title><div class="palace-detail-navigation"><button type="button" aria-label="Cung trước" onclick={() => navigatePalace(-1)}>‹ Trước</button><button type="button" aria-label="Cung sau" onclick={() => navigatePalace(1)}>Sau ›</button><Dialog.Close class="icon-button" aria-label="Đóng"><X size={20}/></Dialog.Close></div></div><Dialog.Description class="sr-only">Thông tin đầy đủ của cung được chọn; dùng nút trước và sau để chuyển cung.</Dialog.Description>{#if current}<PalaceInspector view={current} {showPhi} onPhi={(flow) => selectedPhi = flow}/>{/if}</Dialog.Content></Dialog.Portal></Dialog.Root>

{#if exporting && chart}<div class="export-holder" data-theme={exportTheme} aria-hidden="true"><div class="export-frame" bind:this={exportElement}><ExportChart views={displayViews} school={resultSchool} {chart} showPhi={showPhi} showAnnual={showAnnualStars}/></div></div>{/if}
