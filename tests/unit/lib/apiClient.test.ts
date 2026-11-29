import { describe, expect, it, vi } from 'vitest';
import { apiGet } from '@/lib/api/client';
import { healthPayloadSchema } from '@/lib/shared-types/apiContract';

function stubFetch(response: Response | Error) {
  vi.stubGlobal('fetch', vi.fn(() => (response instanceof Error ? Promise.reject(response) : Promise.resolve(response))));
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('apiGet', () => {
  it('returns validated data for a well-formed response', async () => {
    const result = await apiGet('/health', healthPayloadSchema);
    expect(result.ok).toBe(true);
    expect(vi.mocked(fetch)).toHaveBeenCalledWith('/api/v1/health', expect.objectContaining({ method: 'GET', credentials: 'same-origin' }));
  });

  it('rejects responses that do not match the schema', async () => {
    stubFetch(json({ data: { status: 'degraded' } }));
    const result = await apiGet('/health', healthPayloadSchema);
    expect(result).toMatchObject({ ok: false, error: { kind: 'invalid_response' } });
  });

  it('maps API error envelopes', async () => {
    stubFetch(json({ error: { code: 'not_found', message: 'Nope', requestId: 'r1' } }, 404));
    const result = await apiGet('/missing', healthPayloadSchema);
    expect(result).toEqual({ ok: false, error: { kind: 'http', status: 404, code: 'not_found', message: 'Nope', requestId: 'r1' } });
  });

  it('maps non-JSON responses (e.g. an HTML fallback) to invalid_response', async () => {
    stubFetch(new Response('<!doctype html>', { status: 200, headers: { 'Content-Type': 'text/html' } }));
    const result = await apiGet('/health', healthPayloadSchema);
    expect(result).toMatchObject({ ok: false, error: { kind: 'invalid_response' } });
  });

  it('maps network failures', async () => {
    stubFetch(new TypeError('Failed to fetch'));
    const result = await apiGet('/health', healthPayloadSchema);
    expect(result).toMatchObject({ ok: false, error: { kind: 'network' } });
  });
});
