<script lang="ts">
 import { onDestroy, tick } from 'svelte';
 import type { BirthInput, ChartData, School } from '@/types/chart';
 import type { ApiHistoryTurn } from '@/api/contracts';
 import type { ProfileContext } from '../../../chart/workspace-memory';
 import { captureContext } from './context';
 import { interpret, type RequestPhase } from './transport';
 let { chart, input, school, profile }: { chart: ChartData; input: BirthInput; school: School; profile: ProfileContext } = $props();
 type Message = { role: 'user'|'assistant'; text: string; incomplete?: boolean };
 let messages: Message[] = $state([]); let history: ApiHistoryTurn[] = [];
 let question = $state(''); let includeProfile = $state(false); let phase: RequestPhase = $state('idle'); let error = $state(''); let announcement = $state('');
 let controller: AbortController | null = null; let generation = 0; let lastQuestion = $state(''); let box: HTMLDivElement | undefined = $state(); let follow = true;
 const suggestions = ['Tổng quan lá số', 'Mệnh cách', 'Sự nghiệp', 'Tài chính', 'Tình duyên', 'Gia đạo', 'Đại Vận', 'Lưu Niên', 'Lưu Nguyệt'];
 let busy = $derived(['preparing','requesting','temporal','streaming'].includes(phase));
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
<section class="assistant panel" aria-labelledby="assistant-title">
 <header><div><span class="eyebrow">LUẬN GIẢI / AI</span><h2 id="assistant-title">Đối thoại cùng lá số</h2><p>Khám phá các quan niệm Tử Vi truyền thống qua lá số đã lập.</p></div><button type="button" class="outline-button" onclick={clear} disabled={!messages.length && !busy}>Xóa hội thoại</button></header>
 <div class="context"><strong>Ngữ cảnh lá số đã lập</strong><span>{school === 'nam-phai' ? 'Nam Phái' : 'Trung Châu'} · Năm {chart.annualYear} · {input.gender === 'female' ? 'Nữ' : 'Nam'} · {input.flowBase === 'luu-nien' ? 'Lưu Niên' : input.flowBase === 'tieu-han' ? 'Tiểu Hạn' : 'Đại Vận'}</span><small>Thay đổi trong biểu mẫu chỉ được dùng sau khi cập nhật lá số. Lập lá số khác sẽ xóa hội thoại này.</small></div>
 <p class="privacy">Khi gửi, dữ liệu lá số liên quan và câu hỏi được gửi đến backend và Gemini. Backend có thể lưu quan sát từ lá số và sự kiện tự thuật; xóa hội thoại tại đây không xóa các bản ghi đó. Nội dung mang tính học tập, không thay thế tư vấn chuyên môn.</p>
 {#if school !== 'nam-phai'}<p class="unavailable" role="status">Luận giải AI cho Trung Châu chưa có knowledge pack được kiểm chứng. Phép lập lá số vẫn có sẵn.</p>{:else}
 <!-- svelte-ignore a11y_no_noninteractive_tabindex: keyboard users need to scroll the conversation -->
 <div class="conversation" bind:this={box} onscroll={onScroll} role="region" aria-label="Hội thoại luận giải" tabindex="0">
 {#if !messages.length}<div class="welcome"><span aria-hidden="true">✳</span><h3>Bạn muốn tìm hiểu điều gì?</h3><p>Chọn một chủ đề để soạn câu hỏi, hoặc viết câu hỏi của riêng bạn.</p><div class="topics">{#each suggestions as topic}<button type="button" aria-label={`Gợi ý: ${topic}`} onclick={() => question = `Hãy luận giải ${topic.toLocaleLowerCase('vi')} của lá số này theo quan niệm truyền thống.`}>{topic}</button>{/each}</div></div>{/if}
 {#each messages as message, index}<article class:user={message.role === 'user'} class="message" aria-label={message.role === 'user' ? 'Câu hỏi của bạn' : 'Luận giải AI'}><strong>{message.role === 'user' ? 'Bạn' : 'Trợ lý Tử Vi'}</strong><p>{message.text || (busy && index === messages.length - 1 ? 'Đang chuẩn bị…' : '')}</p>{#if message.incomplete}<small>Chưa hoàn tất</small>{/if}{#if message.role === 'assistant' && message.text && !busy}<button type="button" class="copy" onclick={() => navigator.clipboard.writeText(message.text).then(() => announcement = 'Đã sao chép.').catch(() => announcement = 'Không thể sao chép.')}>Sao chép</button>{/if}</article>{/each}
 </div><p class="sr-only" role="status" aria-live="polite">{announcement}</p>
 {#if error}<div class="error" role="alert">{error} {#if phase === 'failed' && lastQuestion}<button type="button" onclick={() => submit(lastQuestion)}>Thử lại</button>{/if}</div>{/if}
 <form onsubmit={(event) => { event.preventDefault(); void submit(); }}><label class="profile-choice"><input type="checkbox" bind:checked={includeProfile} disabled={busy}/> Gửi thêm tên, nghề nghiệp và tình trạng quan hệ từ hồ sơ (tùy chọn)</label><label for="assistant-question">Câu hỏi của bạn</label><textarea id="assistant-question" rows="2" bind:value={question} onkeydown={keydown} disabled={busy} placeholder="Viết câu hỏi về lá số…"></textarea><div class="composer-actions"><small>Enter để gửi · Shift+Enter để xuống dòng</small>{#if busy}<button type="button" onclick={() => controller?.abort()}>Dừng luận giải</button>{:else}<button type="submit" disabled={!question.trim()}>Gửi câu hỏi</button>{/if}</div></form>
 {/if}
</section>
<style>
.assistant{margin-top:24px;padding:clamp(18px,3vw,32px);font-family:'Plus Jakarta Sans',sans-serif;min-width:0}.assistant header{display:flex;justify-content:space-between;align-items:start;gap:18px}.assistant h2{margin:.4rem 0}.assistant header p,.privacy,.context small,.welcome p,.composer-actions small{color:var(--muted);line-height:1.6}.context{display:flex;flex-wrap:wrap;gap:8px 18px;padding:16px;border:1px solid var(--border);border-radius:12px;background:var(--elevated)}.context small{flex-basis:100%}.privacy{font-size:.82rem;margin:16px 0}.unavailable,.error{padding:14px;border:1px solid var(--border);border-radius:10px}.conversation{height:min(55vh,520px);min-height:260px;overflow:auto;overscroll-behavior:contain;border:1px solid var(--border);border-radius:14px;padding:18px;background:var(--surface)}.welcome{text-align:center;padding:25px 0}.welcome>span{color:var(--accent);font-size:30px}.topics{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.topics button,.copy{background:var(--elevated);border:1px solid var(--border);border-radius:9px;padding:8px 12px;color:inherit}.message{max-width:90%;margin:0 0 18px;padding:14px;border:1px solid var(--border);border-radius:14px;background:var(--elevated);overflow-wrap:anywhere}.message.user{margin-left:auto;border-color:var(--accent)}.message strong{font-size:.8rem;color:var(--accent)}.message p{white-space:pre-wrap;line-height:1.7;margin:.5rem 0}.message small{color:var(--muted)}.copy{display:block;margin-top:8px;font-size:.8rem}form{display:grid;gap:9px;margin-top:16px}textarea{resize:vertical;min-height:70px;max-height:180px;width:100%;border:1px solid var(--border);border-radius:10px;padding:12px;color:inherit;background:var(--elevated);font:inherit}form label{font-size:.85rem}.profile-choice{display:flex;align-items:start;gap:8px;color:var(--muted)}.composer-actions{display:flex;align-items:center;justify-content:space-between;gap:12px}.composer-actions button,.error button{border:1px solid var(--accent);border-radius:9px;padding:10px 14px;background:var(--accent);color:var(--surface);font-weight:700}.composer-actions button:disabled{opacity:.5}.assistant :is(button,textarea,input):focus-visible{outline:3px solid var(--accent);outline-offset:3px}@media(max-width:600px){:global(.assistant-drawer) .assistant{padding:12px}:global(.assistant-drawer) .assistant header{flex-direction:row;align-items:center}:global(.assistant-drawer) .assistant header p{display:none}:global(.assistant-drawer) .assistant h2{font-size:1rem}:global(.assistant-drawer) .assistant header button{padding:7px;font-size:.75rem}:global(.assistant-drawer) .context{padding:10px;gap:4px;font-size:.8rem}:global(.assistant-drawer) .privacy{font-size:.72rem;line-height:1.4;margin:10px 0}:global(.assistant-drawer) form{position:sticky;bottom:0;background:var(--surface);padding:10px 0 max(10px,env(safe-area-inset-bottom));z-index:1}:global(.assistant-drawer) .conversation{height:32dvh;min-height:180px}.assistant header{flex-direction:column}.conversation{height:48dvh}.message{max-width:100%}.composer-actions{flex-wrap:wrap}.assistant{padding-bottom:max(20px,env(safe-area-inset-bottom))}}
</style>
