<script lang="ts">
 import { onDestroy, tick } from 'svelte';
 import type { BirthInput, ChartData, School } from '@/types/chart';
 import type { ApiHistoryTurn } from '@/api/contracts';
 import { QUESTION_MAX_LENGTH } from '@/api/request-limits';
 import type { ProfileContext } from '../../../chart/workspace-memory';
 import { captureContext } from './context';
 import { interpret, type RequestPhase } from './transport';
 let { chart, input, school, profile, palace = '' }: { chart: ChartData; input: BirthInput; school: School; profile: ProfileContext; palace?: string } = $props();
 type Message = { role: 'user'|'assistant'; text: string; incomplete?: boolean };
 let messages: Message[] = $state([]); let history: ApiHistoryTurn[] = [];
 let question = $state(''); let includeProfile = $state(false); let phase: RequestPhase = $state('idle'); let error = $state(''); let announcement = $state('');
 let controller: AbortController | null = null; let generation = 0; let lastQuestion = $state(''); let box: HTMLDivElement | undefined = $state(); let follow = true;
 const suggestions = ['Tổng quan lá số', 'Mệnh cách', 'Sự nghiệp', 'Tài chính', 'Tình duyên', 'Gia đạo', 'Đại Vận', 'Lưu Niên', 'Lưu Nguyệt'];
 let busy = $derived(['preparing','requesting','temporal','streaming'].includes(phase));
 // Gemini có thể suy luận hơn một phút trước chữ đầu tiên: đếm giây để người đọc biết vẫn đang chạy.
 let waited = $state(0);
 $effect(() => {
   if (!busy) return;
   const started = Date.now(); waited = 0;
   const timer = setInterval(() => waited = Math.floor((Date.now() - started) / 1000), 1000);
   return () => clearInterval(timer);
 });
 const waitingText = $derived(waited < 5 ? 'Đang chuẩn bị…' : `Đang luận giải, ${waited} giây.${waited >= 15 ? ' Có thể mất hơn một phút.' : ''}`);
 function invalidate() { generation++; controller?.abort(); controller = null; }
 onDestroy(invalidate);
 function clear() { invalidate(); messages = []; history = []; phase = 'idle'; error = ''; lastQuestion = ''; announcement = 'Đã xóa hội thoại trên thiết bị.'; }
 async function scrollIfFollowing() { await tick(); if (follow && box) box.scrollTop = box.scrollHeight; }
 function onScroll() { if (box) follow = box.scrollHeight - box.scrollTop - box.clientHeight < 80; }
 async function submit(text = question) {
   const prompt = text.trim(); if (!prompt || busy || school !== 'nam-phai') return;
   phase = 'preparing'; error = ''; lastQuestion = prompt;
   const request = ++generation; const abort = new AbortController(); controller = abort;
   const entry = messages.length + 1;
   messages = [...messages, { role: 'user', text: prompt }, { role: 'assistant', text: '' }]; question = ''; follow = true; void scrollIfFollowing();
   try {
     const selected = includeProfile ? { name: profile.name, occupationStatus: profile.occupation, relationshipStatus: profile.relationship } : { name: '', occupationStatus: '', relationshipStatus: '' };
     const context = captureContext(chart, { ...input }, school, selected);
     const answer = await interpret(context, prompt, history, abort.signal, value => { if (request === generation) phase = value; }, text => { if (request !== generation) return; messages[entry] = { role: 'assistant', text }; void scrollIfFollowing(); });
     if (request !== generation) return;
     history = [...history.slice(-4), { role: 'user', text: prompt }, { role: 'model', text: answer }]; phase = 'completed'; announcement = 'Luận giải đã hoàn tất.';
   } catch (cause) {
     if (request !== generation) return;
     const cancelled = abort.signal.aborted; phase = cancelled ? 'cancelled' : 'failed'; messages[entry] = { ...messages[entry], incomplete: true };
     error = cancelled ? 'Đã dừng. Nội dung còn dang dở.' : (cause instanceof Error ? cause.message : 'Không thể kết nối backend.'); announcement = cancelled ? 'Đã dừng luận giải.' : 'Không thể hoàn tất luận giải.';
   } finally { if (request === generation) controller = null; }
 }
 function keydown(event: KeyboardEvent) { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); void submit(); } }
</script>
<section class="assistant" aria-label="Khung hỏi đáp">
 <header><h2 id="assistant-title">Luận giải AI</h2><button type="button" class="assistant-clear" onclick={clear} disabled={!messages.length && !busy}>Xóa hội thoại</button></header>
 <p class="context">{school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'}, năm {chart.annualYear}, {input.gender === 'female' ? 'Nữ' : 'Nam'}, {input.flowBase === 'luu-nien' ? 'Lưu Niên' : input.flowBase === 'tieu-han' ? 'Tiểu Hạn' : 'Lưu Niên Đại Vận'}</p>
 {#if school !== 'nam-phai'}<p class="unavailable" role="status">Luận giải AI cho Trung Châu chưa có knowledge pack được kiểm chứng. Phép lập lá số vẫn có sẵn.</p>{:else}
 <!-- svelte-ignore a11y_no_noninteractive_tabindex: keyboard users need to scroll the conversation -->
 <div class="conversation" bind:this={box} onscroll={onScroll} role="region" aria-label="Hội thoại luận giải" tabindex="0">
 {#if !messages.length}<div class="welcome"><h3>Bạn muốn tìm hiểu điều gì?</h3><p>Chọn một chủ đề để soạn câu hỏi, hoặc viết câu hỏi của riêng bạn.</p></div>{/if}
 {#each messages as message, index}<article class:user={message.role === 'user'} class="message" aria-label={message.role === 'user' ? 'Câu hỏi của bạn' : 'Luận giải AI'}><strong>{message.role === 'user' ? 'Bạn' : 'Trợ lý Tử Vi'}</strong><p>{message.text || (busy && index === messages.length - 1 ? waitingText : '')}</p>{#if message.incomplete}<small>Chưa hoàn tất</small>{/if}{#if message.role === 'assistant' && message.text && !busy}<button type="button" class="copy" onclick={() => navigator.clipboard.writeText(message.text).then(() => announcement = 'Đã sao chép.').catch(() => announcement = 'Không thể sao chép.')}>Sao chép</button>{/if}</article>{/each}
 </div><p class="sr-only" role="status" aria-live="polite">{announcement}</p>
 {#if error}<div class="error" role="alert">{error} {#if phase === 'failed' && lastQuestion}<button type="button" onclick={() => submit(lastQuestion)}>Thử lại</button>{/if}</div>{/if}
 <div class="topics" role="group" aria-label="Gợi ý câu hỏi">
  {#if palace}<button type="button" class="current" aria-label={`Gợi ý: Cung ${palace}`} disabled={busy} onclick={() => question = `Hãy luận giải cung ${palace} của lá số này theo quan niệm truyền thống.`}>Cung {palace}</button>{/if}
  {#each suggestions as topic}<button type="button" aria-label={`Gợi ý: ${topic}`} disabled={busy} onclick={() => question = `Hãy luận giải ${topic.toLocaleLowerCase('vi')} của lá số này theo quan niệm truyền thống.`}>{topic}</button>{/each}
 </div>
 <form onsubmit={(event) => { event.preventDefault(); void submit(); }}><label for="assistant-question">Câu hỏi của bạn</label><textarea id="assistant-question" rows="3" maxlength={QUESTION_MAX_LENGTH} bind:value={question} onkeydown={keydown} disabled={busy} placeholder="Viết câu hỏi về lá số"></textarea><div class="composer-actions"><small>Enter để gửi</small>{#if busy}<button type="button" class="outline-button" onclick={() => controller?.abort()}>Dừng luận giải</button>{:else}<button type="submit" class="button" disabled={!question.trim()}>Gửi câu hỏi</button>{/if}</div></form>
 <div class="privacy"><p>Lá số và câu hỏi được gửi để Gemini luận giải. Thông tin hồ sơ chỉ gửi khi bạn chọn. Hệ thống có thể lưu quan sát từ lá số hoặc sự kiện bạn tự kể. <a href="/privacy">Cách xử lý dữ liệu</a></p><label><input type="checkbox" bind:checked={includeProfile} disabled={busy}/> Gửi thêm tên, nghề nghiệp và tình trạng quan hệ từ hồ sơ</label></div>
 {/if}
</section>
<style>
 .assistant { display: flex; flex-direction: column; gap: 12px; min-height: 0; height: 100%; padding: 20px 22px; background: var(--surface); }
 header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
 h2 { margin: 0; font: 500 26px/1.4 var(--font-display); }
 .assistant-clear { min-height: 44px; padding: 0; border: 0; background: none; color: var(--muted); font-size: 15px; text-decoration: underline; text-underline-offset: 4px; }
 .assistant-clear:disabled { opacity: .55; cursor: default; }
 .context { margin: -6px 0 0; font-size: 14px; color: var(--muted); }
 .conversation { flex: 1; min-height: 160px; overflow: auto; overscroll-behavior: contain; padding: 16px; background: var(--bg); }
 .welcome h3 { margin: 0 0 6px; font-size: 18px; font-weight: 600; }
 .welcome p { margin: 0; font-size: 15.5px; color: var(--muted); }
 .message { margin: 0 0 16px; font-size: 15.5px; line-height: 1.65; overflow-wrap: anywhere; }
 .message strong { font-size: 14px; font-weight: 600; color: var(--muted); }
 .message p { margin: 2px 0 0; white-space: pre-wrap; }
 .message small { color: var(--muted); }
 .message.user { margin-left: 40px; padding: 10px 14px; background: var(--elevated); }
 .copy { min-height: 36px; padding: 0; border: 0; background: none; color: var(--muted); font-size: 14px; text-decoration: underline; text-underline-offset: 4px; }
 .topics { display: flex; flex-wrap: wrap; gap: 6px; }
 .topics button { min-height: 36px; padding: 0 12px; border: 1px solid var(--border); border-radius: 6px; background: none; font-size: 14.5px; }
 .topics button:hover { background: var(--elevated); }
 .topics .current { border-color: var(--gold); }
 form { display: flex; flex-direction: column; gap: 10px; }
 form label { font-weight: 600; }
 textarea { width: 100%; min-height: 84px; max-height: 180px; padding: 12px; resize: vertical; border: 1px solid var(--border); border-radius: 6px; background: var(--bg); color: inherit; font: inherit; }
 .composer-actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
 .composer-actions small { font-size: 14px; color: var(--muted); }
 .privacy { font-size: 14px; line-height: 1.55; color: var(--muted); }
 .privacy p { margin: 0; }
 .privacy label { display: flex; align-items: center; gap: 10px; min-height: 44px; color: var(--text); }
 .privacy input { width: 20px; height: 20px; flex: none; accent-color: var(--gold); }
 .unavailable, .error { margin: 0; padding: 14px; background: var(--elevated); font-size: 15px; }
 .error button { min-height: 36px; padding: 0 12px; border: 1px solid var(--border); border-radius: 6px; background: none; }
 @media (max-width: 1439px) { .topics { flex-wrap: nowrap; flex: none; overflow-x: auto; padding-bottom: 4px; } .topics button { flex: none; white-space: nowrap; } header { padding-right: 44px; } }
</style>
