import type { ApiHistoryTurn, ApiInterpretRequest } from '@/api/contracts';
import { mapBackendErrorToUserMessage, parseTemporalSnapshotsRequired } from '@/api/errors';
import type { SubmissionContext } from './context';
import { readInterpretation } from './stream';

export type RequestPhase = 'idle'|'preparing'|'requesting'|'temporal'|'streaming'|'completed'|'cancelled'|'failed';
export async function interpret(ctx: SubmissionContext, question: string, history: ApiHistoryTurn[], signal: AbortSignal, phase: (state: RequestPhase) => void, delta: (text: string) => void): Promise<string> {
  const body: ApiInterpretRequest = { question, chart: ctx.chart, chartText: ctx.chartText, profile: ctx.profile, history: history.slice(-6), temporalSnapshots: null };
  const send = (request: ApiInterpretRequest) => fetch('/api/interpret', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request), signal });
  phase('requesting');
  let response = await send(body);
  if (response.status === 409) {
    const payload: unknown = await response.json().catch(() => null);
    const required = parseTemporalSnapshotsRequired(payload);
    if (!required || required.anchorYear !== ctx.chart.annualYear || required.maxSnapshots < required.years.length || required.years.some(y => y < 1900 || y > 2100 || y === required.anchorYear) || new Set(required.years).size !== required.years.length) throw new Error('Không thể chuẩn bị dữ liệu lưu niên nhất quán.');
    phase('temporal');
    const snapshots = ctx.buildTemporalSnapshots(required.years);
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    phase('requesting');
    response = await send({ ...body, temporalSnapshots: snapshots });
    if (response.status === 409) throw new Error('Không thể chuẩn bị dữ liệu lưu niên nhất quán.');
  }
  if (!response.ok) {
    if (response.status === 429) throw new Error('Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.');
    const payload: unknown = await response.json().catch(() => null);
    throw new Error(payload ? mapBackendErrorToUserMessage(payload) : `Không thể kết nối backend (HTTP ${response.status}).`);
  }
  if (!response.body) throw new Error('Backend không trả về nội dung.');
  phase('streaming');
  return readInterpretation(response.body, delta);
}
