import { describe, it, expect, vi, afterEach } from 'vitest';
import { readInterpretation } from '../src/lib/features/ziwei/assistant/stream';
import { interpret, INTERPRETATION_DEADLINE_MS } from '../src/lib/features/ziwei/assistant/transport';
import type { SubmissionContext } from '../src/lib/features/ziwei/assistant/context';
function bytes(text: string, size = 1) { const bytes = new TextEncoder().encode(text); return new ReadableStream<Uint8Array>({ start(c) { for (let i = 0; i < bytes.length; i += size) c.enqueue(bytes.slice(i, i + size)); c.close(); } }); }
const valid = 'event: delta\r\ndata: "Tử Vi"\r\n\r\nevent: done\r\ndata: {}\r\n\r\n';
describe('interpretation SSE', () => {
 it('decodes split UTF-8 and CRLF', async () => { const delta = vi.fn(); expect(await readInterpretation(bytes(valid), delta)).toBe('Tử Vi'); expect(delta).toHaveBeenCalledWith('Tử Vi'); });
 it('supports multiple data lines', async () => { expect(await readInterpretation(bytes('event: delta\ndata: "a"\n\nevent: done\ndata: {\ndata: }\n\n'), () => {})).toBe('a'); });
 it('rejects truncated, empty, malformed and error streams', async () => { for (const text of ['event: delta\ndata: "partial"\n\n', 'event: done\ndata: {}\n\n', 'event: delta\ndata: bad\n\n', 'event: error\ndata: {"message":"lỗi"}\n\n']) await expect(readInterpretation(bytes(text), () => {})).rejects.toThrow(); });
});
describe('temporal negotiation', () => {
 afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
 const ctx = { chart: { annualYear: 2026 }, chartText: 'chart', profile: { name: '', occupationStatus: '', relationshipStatus: '' }, buildTemporalSnapshots: vi.fn(() => ({ anchorAnnualYear: 2026, snapshots: [] })) } as unknown as SubmissionContext;
 const required = { code: 'TEMPORAL_SNAPSHOTS_REQUIRED', anchorYear: 2026, years: [2027], maxSnapshots: 5 };
 const conflict = (x: unknown) => new Response(JSON.stringify(x), { status: 409, headers: { 'Content-Type': 'application/json' } });
 it('retries exactly once using the captured anchor', async () => { const fetch = vi.fn().mockResolvedValueOnce(conflict(required)).mockResolvedValueOnce(new Response(bytes(valid))); vi.stubGlobal('fetch', fetch); expect(await interpret(ctx,'question',[],new AbortController().signal,()=>{},()=>{})).toBe('Tử Vi'); expect(fetch).toHaveBeenCalledTimes(2); expect(ctx.buildTemporalSnapshots).toHaveBeenCalledWith([2027]); });
 it('rejects a second conflict, invalid anchor and out-of-range year', async () => { for (const payload of [required, {...required,anchorYear:2025}, {...required,years:[2101]}]) { const fetch=vi.fn().mockResolvedValue(conflict(payload)); vi.stubGlobal('fetch',fetch); await expect(interpret(ctx,'q',[],new AbortController().signal,()=>{},()=>{})).rejects.toThrow(); expect(fetch.mock.calls.length).toBeLessThanOrEqual(2); } });
 it('reports a deadline separately from user cancellation', async () => {
   vi.useFakeTimers();
   vi.stubGlobal('fetch', vi.fn((_url, request) => new Promise((_resolve, reject) => {
     request.signal.addEventListener('abort', () => reject(request.signal.reason), { once: true });
   })));
   const request = interpret(ctx, 'q', [], new AbortController().signal, () => {}, () => {});
   const expectation = expect(request).rejects.toThrow('quá thời gian chờ');
   await vi.advanceTimersByTimeAsync(INTERPRETATION_DEADLINE_MS);
   await expectation;
 });
 it('maps rate limiting', async () => { vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('',{status:429}))); await expect(interpret(ctx,'q',[],new AbortController().signal,()=>{},()=>{})).rejects.toThrow('quá nhiều'); });
});
