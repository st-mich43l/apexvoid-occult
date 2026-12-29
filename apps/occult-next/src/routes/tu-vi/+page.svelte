<script lang="ts">
 import { Dialog } from 'bits-ui';
 import { onMount, tick } from 'svelte';
 import { X } from '@lucide/svelte';
 import { fade } from 'svelte/transition';
 import type { BirthInput, ChartData, ChartPhiFlow, School } from '@/types/chart';
 import { chartView, makeChart } from '../../lib/adapters/chart';
 import ChartGrid from '../../lib/components/ChartGrid.svelte';
 import PalaceMap from '../../lib/components/PalaceMap.svelte';
 import PalaceInspector from '../../lib/components/PalaceInspector.svelte';
 import ProfileForm from '../../lib/features/ziwei/profile/ProfileForm.svelte';
 import ExportChart from '../../lib/components/ExportChart.svelte';
 import PageHeader from '../../lib/components/layout/PageHeader.svelte';
 import EntryArt from '../../lib/components/EntryArt.svelte';
 import { EXTERNAL_LINK, LEGACY_TU_VI } from '../../lib/navigation/registry';
 import { warmChartFonts } from '../../lib/fonts/warm-chart-fonts';
 import { renderChartPng } from '../../lib/export/chart-png';
 import { hasUnappliedChanges, normalizeDraft, recallWorkspace, rememberWorkspace } from '../../lib/chart/workspace-memory';
 import { buildChartText, calculateForAnnualYear } from '@/lib/ziwei/chart';
 import { parseAnnualYear } from '@/lib/ziwei/calculation-input';
 import { birthDateNotes } from '@/lib/ziwei/birth-date-notes';
 import { buildStaticFrame } from '@/lib/ziwei/analysis/frame';
 import ChartMetadata from '../../lib/components/ChartMetadata.svelte';
 import MajorFortune from '../../lib/features/ziwei/analysis/MajorFortune.svelte';
 import MonthlyFlow from '../../lib/features/ziwei/analysis/MonthlyFlow.svelte';
 import Assistant from '../../lib/features/ziwei/assistant/Assistant.svelte';
 import Radar from '../../lib/features/ziwei/visualization/Radar.svelte';
 import AnnualDetail from '../../lib/features/ziwei/analysis/AnnualDetail.svelte';
 import AnnualScores from '../../lib/features/ziwei/analysis/AnnualScores.svelte';
 import { AnalysisCache } from '../../lib/features/ziwei/analysis/analysis-cache';
 import { renderExplanationKey } from '@/lib/ziwei/presentation/explanation-renderer';
 import type { AnnualAxesResult } from '@/lib/ziwei/analysis/modules/annual-axes';
 import type { AnnualAxisDomain } from '@/lib/ziwei/analysis/contracts/annual-axes';
 import type { AnalyzeAllPalacesResult } from '@/lib/ziwei/analysis/modules/palace-overview/analyze-all-palaces';
 import { ANNUAL_AXIS_DOMAIN_ORDER, ANNUAL_AXIS_LABEL_VI, ANNUAL_AXIS_BAND_LABEL_VI, annualAxisGapVi } from '@/lib/ziwei/presentation/annual-axes-labels';
 let input: BirthInput = $state({ solarDate: '1991-09-21', birthHour: 'Dậu', gender: 'female', timezone: '7', annualYear: String(new Date().getFullYear()), flowBase: 'dai-van' });
 let school: School = $state('nam-phai');
 let profileContext = $state({ name: '', occupation: '', relationship: '' });
 let generatedProfile = $state({ name: '', occupation: '', relationship: '' });
 let resultSchool: School = $state('nam-phai');
 let chart: ChartData | null = $state(null);
 let generatedInput: BirthInput | null = $state(null);
 let feedback = $state('');
 let yearDraft = $state('');
 let showRelations = $state(true);
 let showPhi = $state(false);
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
 /** ≥ 1440px: chat nằm cố định cạnh lá số, không phải lớp nổi. */
 let wide = $state(false);
 /** ≥ 1900px: thêm cột chi tiết cung, đủ sao, giữa lá số và chat. */
 let roomy = $state(false);
 let fullChartOpen = $state(true);
 let workspaceOptions: HTMLDetailsElement = $state()!;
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
 // Đường dẫn xem trước V0.15, không có liên kết công khai.
 let scorePreview = $state(false);
 onMount(() => {
  scorePreview = new URLSearchParams(location.search).get('khi-van') === 'moi';
   ready = true;
   const media = window.matchMedia('(max-width: 600px), (max-height: 500px)');
   const updateMobile = () => { mobileAssistant = media.matches; assistantOpen = false; };
   updateMobile(); media.addEventListener('change', updateMobile);
   const wideMedia = window.matchMedia('(min-width: 1440px)');
   const syncWide = () => { wide = wideMedia.matches; if (wide) { assistantOpen = false; inspectorOpen = false; } };
   syncWide(); wideMedia.addEventListener('change', syncWide);
   const roomyMedia = window.matchMedia('(min-width: 1900px)');
   const syncRoomy = () => { roomy = roomyMedia.matches; };
   syncRoomy(); roomyMedia.addEventListener('change', syncRoomy);
   const phoneMedia = window.matchMedia('(max-width: 760px)');
   const syncPhone = () => { if (!phoneMedia.matches) fullChartOpen = true; };
   phoneMedia.addEventListener('change', syncPhone);
   const closeOptionsOutside = (event: PointerEvent) => {
     if (workspaceOptions?.open && event.target instanceof Node && !workspaceOptions.contains(event.target)) workspaceOptions.open = false;
     if (toolbarMoreMenu?.open && event.target instanceof Node && !toolbarMoreMenu.contains(event.target)) toolbarMoreMenu.open = false;
   };
   document.addEventListener('pointerdown', closeOptionsOutside);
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
       const menu = chartWorkspace?.querySelector<HTMLDetailsElement>('.toolbar-more[open], .workspace-options[open]');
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
         generatedProfile = { ...saved.generated.context ?? { name: '', occupation: '', relationship: '' } };
         resultSchool = saved.generated.school;
         yearDraft = String(chart.annualYear);
         selected = saved.selected;
         loadAvailability(resultSchool);
       } catch { error = 'Không thể khôi phục lá số trước đó.'; }
     }
   }
   return () => { media.removeEventListener('change', updateMobile); wideMedia.removeEventListener('change', syncWide); roomyMedia.removeEventListener('change', syncRoomy); phoneMedia.removeEventListener('change', syncPhone); document.removeEventListener('pointerdown', closeOptionsOutside); document.removeEventListener('fullscreenchange', syncFullscreen); document.removeEventListener('keydown', exitFallbackOnEscape); document.body.classList.remove('chart-immersive'); rememberWorkspace({ input: normalizeDraft($state.snapshot(input)), school, context: $state.snapshot(profileContext), analysisModule: activeAnalysis, generated: chart && generatedInput ? { input: { ...generatedInput }, school: resultSchool, context: $state.snapshot(generatedProfile) } : null, selected, mode }); analysisCache.reset(); analysisRequest++; availabilityRequest++; };
 });
 let exporting = $state(false);
 let exportTheme: 'light' | 'dark' = $state('dark');
 let exportOptions = $state({ theme: 'dark' as 'dark' | 'light', selected: 0, showPhi: false, showAnnual: true, showTransformations: true });
 let exportElement: HTMLDivElement = $state()!;
 let views = $derived(chart ? chartView(chart, resultSchool) : []);
 let displayViews = $derived(views.map(view => ({ ...view, stars: view.stars.filter(star => (showTransformations || !(star.fact.source ?? '').endsWith('-mutagen')) && (showAnnualStars || !star.annual)) })));
 let dateNotes = $derived(generatedInput ? birthDateNotes(generatedInput, resultSchool) : []);
 let dirty = $derived(hasUnappliedChanges(input, school, generatedInput ? { input: generatedInput, school: resultSchool, context: generatedProfile } : null, profileContext));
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
   analysisError = '';
   analysisRequest++;
   analysisLoading = false;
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
   }).then(result => {
     if (chart !== snapshot || resultSchool !== snapshotSchool) throw new Error('stale chart analysis');
     annualResult = result;
     return result;
   });
 }
 async function loadAnalysis(kind: 'annual-axes' | 'palace-overview') {
   if (!chart) return;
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
     chart = next; generatedInput = snapshot; generatedProfile = $state.snapshot(profileContext); resultSchool = school; selected = next.menhIndex; yearDraft = String(next.annualYear);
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
   try { await navigator.clipboard.writeText(buildChartText(chart, resultSchool, generatedInput.gender, dateNotes)); feedback = 'Đã sao chép lá số.'; }
   catch { feedback = 'Không thể sao chép. Vui lòng thử trên trình duyệt hỗ trợ.'; }
 }
 function downloadText() {
   if (!chart || !generatedInput) return;
   const url = URL.createObjectURL(new Blob([buildChartText(chart, resultSchool, generatedInput.gender, dateNotes)], { type: 'text/plain;charset=utf-8' }));
   const link = document.createElement('a'); link.href = url; link.download = 'la-so-tu-vi.txt'; link.click();
   setTimeout(() => URL.revokeObjectURL(url), 1000);
   feedback = 'Đã xuất nội dung lá số.';
 }
 function choose(index: number) { selectedPhi = null; selected = index; if (wide) return; openInspector(); }
 function openInspector() { previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null; inspectorOpen = true; }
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
   if (wide) { chartWorkspace.querySelector<HTMLElement>('#assistant-question')?.focus(); return; }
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
 async function openScoreDetail(module: AnalysisModule) {
   openAnalysis(module);
   await openAnalysisDrawer();
 }
 async function closeDrawer(drawer: 'analysis' | 'assistant') {
   if (drawer === 'analysis') analysisOpen = false;
   else assistantOpen = false;
   await tick();
   previousFocus?.focus();
 }
 function trapDialogFocus(event: KeyboardEvent) {
   if (event.key !== 'Tab' || !(event.currentTarget instanceof HTMLElement)) return;
   const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex="0"]')]
     .filter(element => element.tabIndex >= 0 && element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible');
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
   exportOptions = { theme: exportTheme, selected, showPhi, showAnnual: showAnnualStars, showTransformations };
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
{#snippet relatedPalaces()}
   <div class="related-palaces">{#each frame?.nodes.filter(node => node.role !== 'focus') ?? [] as node (node.palaceBranch)}{@const view = views.find(item => item.palace.branch === node.palaceBranch)}{#if view}<button type="button" onclick={() => choose(view.palace.index)}><span><strong>{view.palace.name}</strong> <small>{node.role === 'opposite' ? 'xung chiếu' : 'tam hợp'}</small></span><span>{view.stars.filter(star => star.fact.layer === 'major').map(star => star.fact.name).join(', ') || 'Vô chính diệu'}</span></button>{/if}{/each}</div>
{/snippet}
<main id="main" class="workspace wrap" class:chart-workspace={!!chart} class:entry={!chart} class:immersive={immersiveFallback} bind:this={chartWorkspace}>
 {#if error}<p class="error workspace-toast" role="alert">{error}</p>{:else if chart && dirty && !formOpen}<p class="draft-warning workspace-toast" role="status">Hồ sơ đã thay đổi nhưng chưa áp dụng. Lá số và bản xuất vẫn dùng thông tin đã lập.</p>{/if}
 <div aria-live="polite" class="sr-only">{chart ? 'Lá số đã được tạo.' : ''}</div>
 <p class="sr-only" role="status">{feedback}</p>
 {#if formOpen}<aside id="chart-profile" class="profile panel" role={chart ? 'dialog' : undefined} aria-modal={chart ? 'true' : undefined} aria-label={chart ? 'Hồ sơ lá số' : undefined} onkeydown={chart ? trapDialogFocus : undefined} transition:fade={{duration:160}}><div class="panel-heading"><button type="button" class="profile-drawer-close" aria-label="Đóng hồ sơ" onclick={closeProfile}><X size={18}/></button><h2>Hồ sơ lá số</h2><p>Thông tin được tính trên thiết bị của bạn.</p></div><ProfileForm bind:input bind:school bind:context={profileContext} {ready} generated={!!chart} ongenerate={generate}/>{#if chart && dirty}<p class="draft-warning" role="status">Hồ sơ đã thay đổi nhưng chưa áp dụng. Lá số và bản xuất vẫn dùng thông tin đã lập.</p>{/if}<p class="privacy-note">Dữ liệu sinh không được đưa vào đường dẫn.</p></aside>{/if}
 <div class="chart-column">
 <PageHeader title="Lá số Tử Vi" description={chart ? `${generatedInput?.gender === 'female' ? 'Nữ' : 'Nam'}, ${chart.solar.day}/${chart.solar.month}/${chart.solar.year}, giờ ${chart.birthHourBranch}` : 'Nhập ngày giờ sinh để lập lá số.'}>
  {#snippet actions()}
   {#if chart}
   <div class="year-stepper" role="group" aria-label="Năm xem hạn"><button type="button" class="outline-button" onclick={() => changeYear(-1)} disabled={exporting || chart.annualYear <= 1900} aria-label="Năm trước">‹</button><strong>Năm {chart.annualYear}</strong><button type="button" class="outline-button" onclick={() => changeYear(1)} disabled={exporting || chart.annualYear >= 2100} aria-label="Năm sau">›</button></div>
   <details class="workspace-options" bind:this={workspaceOptions}><summary class="outline-button">Tùy chọn hiển thị</summary><div class="workspace-options-content">
 <p class="options-year">{chart.annualStem} {chart.annualBranch}, {chart.nominalAge} tuổi</p>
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
 <div class="chart-control-switches" role="group" aria-label="Mối liên hệ"><button class="option-toggle" type="button" aria-pressed={showRelations} onclick={() => showRelations = !showRelations}>Tam phương tứ chính</button></div>
 <div class="chart-control-switches" role="group" aria-label="Tứ Hóa và Phi Hóa"><label class="chart-switch"><input type="checkbox" bind:checked={showTransformations}/> <span>Tứ Hóa</span></label><label class="chart-switch"><input type="checkbox" bind:checked={showPhi}/> <span>Phi Hóa</span></label></div>
 </div>
 {#if showRelations && frame}<p class="relationship-control">Xung chiếu: {frame.nodes.filter(node => node.role === 'opposite').map(node => `${node.palaceName} (${node.palaceBranch})`).join(', ')}. Tam hợp: {frame.nodes.filter(node => node.role === 'trine').map(node => `${node.palaceName} (${node.palaceBranch})`).join(', ')}.</p>{/if}
 {#if showTransformations}<details class="transformation-details"><summary>Tứ Hóa theo nguồn</summary>
   {#each [{label: 'Bản mệnh', records: chart.natalMutagens}, {label: 'Lưu niên', records: chart.annualMutagens}, {label: 'Đại Vận', records: chart.majorMutagens}] as group}
     <h4>{group.label}</h4><ul>{#each group.records ?? [] as record}<li>{record.mutagen} · {record.starName} → {record.palace?.name ?? 'Chưa có đích'}</li>{:else}<li>Không có dữ liệu</li>{/each}</ul>
   {/each}
 </details>{/if}
</div></details>
   {/if}
   {#if chart}<button bind:this={profileToggle} class="outline-button" aria-expanded={formOpen} aria-controls="chart-profile" onclick={async () => { formOpen = !formOpen; if (formOpen) { await tick(); chartWorkspace.querySelector<HTMLElement>('#chart-profile button, #chart-profile input, #chart-profile select')?.focus(); } }}>Hồ sơ</button>{/if}
   {#if chart}
   <button class="outline-button" aria-pressed={fullscreen || immersiveFallback} onclick={toggleFullscreen}>{fullscreen || immersiveFallback ? 'Thoát toàn màn hình' : 'Toàn màn hình'}</button>
   <details bind:this={toolbarMoreMenu} class="toolbar-more"><summary class="outline-button">Thêm</summary><div class="toolbar-more-menu"><button type="button" onclick={openAnalysisFromToolbar}>Phân tích</button><button type="button" onclick={openAssistantFromToolbar}>Luận giải AI</button><button type="button" onclick={() => { closeToolbarMenu(); downloadText(); }}>Tải TXT</button><button type="button" onclick={() => { closeToolbarMenu(); copyText(); }}>Sao chép</button></div></details>
   <button type="button" class="button" onclick={exportPng} disabled={exporting}>{exporting ? 'Đang xuất…' : 'Tải PNG'}</button>
   {/if}
  {/snippet}
 </PageHeader>
 {#if chart && generatedInput}
 {#if dateNotes.length}<div class="birth-date-notes" role="note" aria-label="Lưu ý về ngày sinh">{#each dateNotes as note}<p>{note}</p>{/each}</div>{/if}
 <section class="chart-panel" aria-label="Lá số">
 {#if mode === 'overview'}
  <PalaceMap {views} {selected} onselect={choose} title={[`${chart.solar.day}/${chart.solar.month}/${chart.solar.year}, giờ ${chart.birthHourBranch}`, `${chart.menhElement}, ${chart.cuc.name}`, `${chart.annualYear}, ${chart.nominalAge} tuổi`]} />
  <details class="full-chart" bind:open={fullChartOpen}><summary>Lá số đầy đủ</summary>
  <ChartGrid {views} {selected} onselect={choose} school={resultSchool} {chart} {showPhi} showAnnual={showAnnualStars} {showTransformations} phiSource={showPhi ? selectedPhi?.source.index ?? null : null} phiTarget={showPhi ? selectedPhi?.target?.index ?? null : null} temporal={temporalPalaces} {viewMode} {zoomPercent} relationships={showRelations ? relationshipGeometry : []} />
  </details>
 {:else}<div class="reading-mode"><ChartMetadata {chart} school={resultSchool}/><div class="reading-list">{#each displayViews as view}<button class:active={view.palace.index === selected} onclick={() => choose(view.palace.index)}>{view.palace.name}<span>{view.palace.branch}</span></button>{/each}</div>{#if current}<PalaceInspector view={current} {showPhi} onPhi={(flow) => selectedPhi = flow}/>{/if}</div>{/if}
 <div class="chart-foot">  {#if showPhi && selectedPhi}<p class="brightness-key" role="status">Phi {selectedPhi.mutagen}, {selectedPhi.starName}: {selectedPhi.source.name} → {selectedPhi.target?.name ?? 'Chưa có đích'}{selectedPhi.self ? ', tự hóa' : ''}</p>{/if}
  <div class="chart-toolbar"><div class="mode-control" role="group" aria-label="Cách xem"><button type="button" aria-pressed={mode === 'overview'} class:active={mode === 'overview'} onclick={() => mode = 'overview'}>Tổng quan</button><button type="button" aria-pressed={mode === 'reading'} class:active={mode === 'reading'} onclick={() => mode = 'reading'}>Đọc từng cung</button></div><div class="toolbar-actions">{#if !roomy}<button type="button" onclick={openInspector}>Chi tiết cung</button>{/if}<label><span class="sr-only">Giao diện ảnh xuất</span><select bind:value={exportTheme}><option value="dark">Ảnh tối</option><option value="light">Ảnh sáng</option></select></label><button type="button" onclick={() => viewMode = viewMode === 'fit' ? 'actual' : 'fit'} aria-pressed={viewMode === 'actual'}>{viewMode === 'fit' ? 'Kích thước tự nhiên' : 'Vừa màn hình'}</button><label class="zoom-control"><span>Thu phóng</span><input aria-label="Thu phóng lá số" type="range" min="75" max="250" step="25" bind:value={zoomPercent}/><output>{zoomPercent}%</output></label></div></div>
 </div>
 </section>
 <AnnualScores {chart} input={generatedInput} school={resultSchool} year={chart.annualYear} available={availability.find(item => item.module === 'annual-axes')?.status === 'available'} checking={availabilityLoading} preview={scorePreview} onyear={(value) => setYear(String(value))} onmodule={(module) => openScoreDetail(module)}/>
 {/if}
 </div>
 {#if chart && generatedInput}
 <aside class="chart-side" aria-label="Chi tiết cung và luận giải">
  <section class="palace-summary" aria-live="polite">
   {#if current}<h2>{current.palace.name}</h2>
   <p>{current.palace.stem} {current.palace.branch}{current.palace.majorFortune ? `, đại vận ${current.palace.majorFortune.start}–${current.palace.majorFortune.end} tuổi` : ''}</p>
   {@render relatedPalaces()}
   <button type="button" class="text-link" onclick={openInspector}>Xem đủ sao của cung</button>{/if}
  </section>
  {#if roomy && current}<section class="palace-detail" aria-label="Chi tiết cung đang chọn"><PalaceInspector view={current} {showPhi} onPhi={(flow) => selectedPhi = flow}/><h3>Cung liên quan</h3>{@render relatedPalaces()}</section>{/if}
  <button type="button" class="button assistant-launcher" onclick={() => openAssistantDrawer()}>Hỏi về lá số</button>
  <div class="drawer-backdrop assistant-backdrop" class:open={assistantOpen} class:docked={wide} hidden={!assistantOpen && !(wide)}>
   <div class="assistant-drawer dialog-content" role={wide ? undefined : 'dialog'} aria-modal={wide ? undefined : 'true'} aria-label={wide ? undefined : 'Trợ lý Tử Vi'} onkeydown={wide ? undefined : trapDialogFocus}>
    <button bind:this={assistantCloseButton} class="icon-button assistant-close" aria-label="Đóng trợ lý" onclick={() => closeDrawer('assistant')}><X size={20}/></button>
    {#key generatedInput}
      <Assistant {chart} input={generatedInput} school={resultSchool} profile={generatedProfile} palace={current?.palace.name ?? ''} />
    {/key}
   </div>
  </div>
 </aside>
 <div class="drawer-backdrop analysis-backdrop" class:open={analysisOpen} hidden={!analysisOpen}><dialog open class="availability panel analysis-drawer" aria-modal="true" aria-label="Phân tích lá số" onkeydown={trapDialogFocus}><header class="dialog-bar"><strong>Phân tích lá số</strong><button bind:this={analysisCloseButton} class="icon-button" aria-label="Đóng phân tích" onclick={() => closeDrawer('analysis')}><X size={20}/></button></header><div class="availability-status">{#if availabilityLoading}<span>Đang kiểm tra trạng thái…</span>{/if}{#each availability as item}<span>{moduleLabels[item.module as keyof typeof moduleLabels]} · {item.status === 'available' ? `Có sẵn (${item.version})` : 'Chưa có sẵn'}</span>{/each}</div>
 <p>Lá số đã lập · {resultSchool === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'} · Năm {chart.annualYear}</p><p>Phân tích cấu trúc thử nghiệm; không phải dự đoán đã được hiệu chỉnh.</p>
 <div class="analysis-actions"><button class="outline-button" type="button" disabled={availability.find(item => item.module === 'palace-overview')?.status !== 'available'} aria-pressed={activeAnalysis === 'palace-overview'} onclick={() => openAnalysis('palace-overview')}>Xem tổng quan cung</button><button class="outline-button" type="button" disabled={availability.find(item => item.module === 'annual-axes')?.status !== 'available'} aria-pressed={activeAnalysis === 'annual-axes'} onclick={() => openAnalysis('annual-axes')}>Xem sáu trục năm</button><button class="outline-button" type="button" disabled={availability.find(item => item.module === 'major-fortune')?.status !== 'available'} aria-pressed={activeAnalysis === 'major-fortune'} onclick={() => openAnalysis('major-fortune')}>Xem Đại Vận</button><button class="outline-button" type="button" disabled={resultSchool === 'nam-phai' && availability.find(item => item.module === 'monthly-flow')?.status !== 'available'} aria-pressed={activeAnalysis === 'monthly-flow'} onclick={() => openAnalysis('monthly-flow')}>Xem Lưu Nguyệt</button></div>
 {#if showMajor}<div hidden={activeAnalysis !== 'major-fortune'}><MajorFortune {chart} school={resultSchool}/></div>{/if}
 {#if showMonthly && generatedInput}<div hidden={activeAnalysis !== 'monthly-flow'}><MonthlyFlow {chart} school={resultSchool} timezone={Number(generatedInput.timezone)} getAnnual={getAnnualResult}/></div>{/if}
 {#if analysisLoading}<p role="status">Đang tải phân tích…</p>{/if}{#if analysisError}<p role="alert">{analysisError}</p>{/if}
 {#if palaceResult && activeAnalysis === 'palace-overview'}<section aria-label="Tổng quan cung thử nghiệm"><h3>Tổng quan cung · thử nghiệm</h3><p>Điểm cấu trúc đóng băng; chưa được hiệu chỉnh theo dữ liệu chuyên gia.</p><Radar scores={orderedPalaceResults.map(result => result.score)} labels={orderedPalaceResults.map(result => result.palaceName)}/><div class="analysis-list">{#each orderedPalaceResults as result}<button type="button" class="outline-button" onclick={() => choose(result.palaceIndex)}>{result.palaceName} · {result.score.toFixed(1)} · {palaceBandLabels[result.band]}</button>{/each}</div>{#if orderedPalaceResults.find(result => result.palaceIndex === selected)}{@const selectedResult = orderedPalaceResults.find(result => result.palaceIndex === selected)!}<p>{selectedResult.palaceName}: {selectedResult.score.toFixed(1)} · {palaceBandLabels[selectedResult.band]}</p><ul>{#each [...selectedResult.topSupportDrivers, ...selectedResult.topPressureDrivers] as evidence}<li>{renderExplanationKey(evidence.explanationKey, evidence.label)} · {evidence.palaceName}</li>{/each}</ul><details><summary>Toàn bộ bằng chứng</summary><ul>{#each selectedResult.allEvidence as evidence}<li>{renderExplanationKey(evidence.explanationKey, evidence.label)} · {evidence.palaceName}</li>{/each}</ul></details>{/if}</section>{/if}
 {#if annualResult && activeAnalysis === 'annual-axes'}<section aria-label="Sáu trục năm"><h3>Sáu trục năm {annualResult.annualYear} · {annualResult.versions.engineVersion}</h3>{#if annualResult.releaseStage === 'experimental'}<p>Mô hình thử nghiệm, chưa hiệu chỉnh.</p>{/if}<Radar scores={ANNUAL_AXIS_DOMAIN_ORDER.map(domain => annualResult!.axes[domain].status === 'unavailable' ? null : annualResult!.axes[domain].score)} labels={ANNUAL_AXIS_DOMAIN_ORDER.map(domain => ANNUAL_AXIS_LABEL_VI[domain])}/><div class="analysis-list">{#each ANNUAL_AXIS_DOMAIN_ORDER as domain}{@const axis = annualResult.axes[domain]}<button type="button" class="outline-button" aria-pressed={selectedAxis === domain} onclick={() => selectedAxis = selectedAxis === domain ? null : domain}>{ANNUAL_AXIS_LABEL_VI[domain]} · {axis.status === 'unavailable' ? 'Chưa đủ dữ liệu' : `${axis.score.toFixed(1)} · ${ANNUAL_AXIS_BAND_LABEL_VI[axis.band]}${annualAxisGapVi(axis) ? `, ${annualAxisGapVi(axis)}` : ''}`}</button>{/each}</div>{#if selectedAxis}<AnnualDetail axis={annualResult.axes[selectedAxis]} domain={selectedAxis} {chart} school={resultSchool}/>{/if}</section>{/if}
 <p><a class="inline-link" href={LEGACY_TU_VI.href} {...EXTERNAL_LINK}>{LEGACY_TU_VI.label}</a></p></dialog></div>
 {/if}
 {#if !chart}<EntryArt ring="tu-vi" birthHour={input.birthHour} /><a class="full-version" href={LEGACY_TU_VI.href} {...EXTERNAL_LINK}><span><strong>{LEGACY_TU_VI.label}</strong><small>{LEGACY_TU_VI.modules}, nhập lại thông tin sinh.</small></span></a>{/if}
</main>
<Dialog.Root bind:open={inspectorOpen}><Dialog.Portal><Dialog.Overlay class="dialog-overlay"/><Dialog.Content class="dialog-content" onCloseAutoFocus={(event) => { event.preventDefault(); requestAnimationFrame(() => chartWorkspace.querySelector<HTMLElement>(`.traditional-palace[data-palace-index="${selected}"]`)?.focus()); }}><div class="dialog-bar"><Dialog.Title>Chi tiết cung {current?.palace.name ?? ''}</Dialog.Title><div class="palace-detail-navigation"><button type="button" aria-label="Cung trước" onclick={() => navigatePalace(-1)}>‹ Trước</button><button type="button" aria-label="Cung sau" onclick={() => navigatePalace(1)}>Sau ›</button><Dialog.Close class="icon-button" aria-label="Đóng"><X size={20}/></Dialog.Close></div></div><Dialog.Description class="sr-only">Thông tin đầy đủ của cung được chọn; dùng nút trước và sau để chuyển cung.</Dialog.Description>{#if current}<PalaceInspector view={current} {showPhi} onPhi={(flow) => selectedPhi = flow}/>{/if}</Dialog.Content></Dialog.Portal></Dialog.Root>

{#if exporting && chart}<div class="export-holder" data-theme={exportOptions.theme} aria-hidden="true"><div class="export-frame" bind:this={exportElement}><ExportChart {views} selected={exportOptions.selected} school={resultSchool} {chart} showPhi={exportOptions.showPhi} showAnnual={exportOptions.showAnnual} showTransformations={exportOptions.showTransformations} /></div></div>{/if}
