/** Parse SSE across arbitrary UTF-8 and line boundaries. A done event is mandatory. */
export async function readInterpretation(stream: ReadableStream<Uint8Array>, onDelta: (text: string) => void): Promise<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '', answer = '', event = '', data: string[] = [], completed = false;
  const dispatch = () => {
    if (!data.length) { event = ''; return; }
    let value: unknown;
    try { value = JSON.parse(data.join('\n')); } catch { throw new Error('Dữ liệu phản hồi không hợp lệ.'); }
    if (event === 'delta') {
      if (typeof value !== 'string') throw new Error('Dữ liệu phản hồi không hợp lệ.');
      answer += value; onDelta(answer);
    } else if (event === 'error') {
      const message = typeof value === 'object' && value !== null && 'message' in value && typeof value.message === 'string' ? value.message : 'Không thể hoàn tất luận giải.';
      throw new Error(message);
    } else if (event === 'done') completed = true;
    event = ''; data = [];
  };
  const line = (value: string) => {
    if (!value) { dispatch(); return; }
    if (value.startsWith(':')) return;
    const colon = value.indexOf(':');
    const field = colon < 0 ? value : value.slice(0, colon);
    let fieldValue = colon < 0 ? '' : value.slice(colon + 1);
    if (fieldValue.startsWith(' ')) fieldValue = fieldValue.slice(1);
    if (field === 'event') event = fieldValue;
    if (field === 'data') data.push(fieldValue);
  };
  const consume = (final = false) => {
    for (;;) {
      const match = /\r\n|\r|\n/.exec(buffer);
      if (!match || (!final && match[0] === '\r' && match.index === buffer.length - 1)) break;
      line(buffer.slice(0, match.index)); buffer = buffer.slice(match.index + match[0].length);
    }
  };
  try {
    while (!completed) {
      const chunk = await reader.read();
      if (chunk.done) { buffer += decoder.decode(); consume(true); break; }
      buffer += decoder.decode(chunk.value, { stream: true }); consume();
    }
    if (!completed) throw new Error('Kết nối kết thúc trước khi luận giải hoàn tất.');
    if (!answer.trim()) throw new Error('Backend không trả về nội dung.');
    return answer;
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}
