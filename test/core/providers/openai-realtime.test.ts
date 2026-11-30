import { describe, expect, it, vi } from 'vitest';
import { createOpenAIProvider } from '../../../src/core/providers/openai';
import { isRealtimeModel } from '../../../src/core/providers/openai-realtime';

class FakeSocket {
  static last: FakeSocket;
  onmessage: ((event: { data: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  onclose: (() => void) | null = null;
  onopen: (() => void) | null = null;
  send = vi.fn();
  close = vi.fn();
  constructor(public url: string, public protocols: string[]) { FakeSocket.last = this; }
  emit(event: object) { this.onmessage?.({ data: JSON.stringify(event) }); }
}
const cfg = { apiKey: 'sk-test', model: 'gpt-realtime-2.1-mini', voices: '' };
function setup() {
  const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ value: 'ek_test' }), { status: 200 }));
  const p = createOpenAIProvider(cfg, { fetch: fetchImpl as unknown as typeof fetch,
    getWebSocket: () => FakeSocket as unknown as typeof WebSocket });
  return { p, fetchImpl };
}
describe('experimental OpenAI Realtime', () => {
  it('routes realtime model names but not legacy TTS', () => {
    expect(isRealtimeModel(cfg.model)).toBe(true);
    expect(isRealtimeModel('gpt-4o-mini-tts')).toBe(false);
  });
  it('uses an ephemeral key and returns 24 kHz mono PCM WAV', async () => {
    const { p, fetchImpl } = setup();
    const promise = p.synthesize('Hello', { voice: 'marin', signal: new AbortController().signal });
    await vi.waitFor(() => expect(FakeSocket.last?.onmessage).toBeTruthy());
    const ws = FakeSocket.last;
    expect(ws.protocols).toContain('openai-insecure-api-key.ek_test');
    expect(ws.url).not.toContain(cfg.apiKey);
    expect(fetchImpl.mock.calls.length).toBe(1);
    ws.emit({ type: 'session.created' });
    expect(JSON.parse(ws.send.mock.calls[0][0]).item.content[0].text).toBe('Hello');
    ws.emit({ type: 'response.output_audio.delta', delta: 'AQACAA==' });
    ws.emit({ type: 'response.output_audio_transcript.done', transcript: 'Hello' });
    ws.emit({ type: 'response.done', response: { status: 'completed' } });
    const result = await promise;
    expect(result.audio.type).toBe('audio/wav');
    const buffer = await result.audio.arrayBuffer();
    expect(new DataView(buffer).getUint32(24, true)).toBe(24000);
    expect(new Uint8Array(buffer).slice(44)).toEqual(new Uint8Array([1, 0, 2, 0]));
    expect(result.timestamps).toBeUndefined();
    expect(ws.close).toHaveBeenCalled();
  });
  it('does not make requests when already aborted', async () => {
    const { p, fetchImpl } = setup();
    const c = new AbortController(); c.abort();
    await expect(p.synthesize('Hi', { voice: 'marin', signal: c.signal })).rejects.toThrow('aborted');
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
