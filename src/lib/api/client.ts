import { z } from 'zod';
import { API_BASE_PATH, apiErrorBodySchema } from '@/lib/shared-types/apiContract';

const successEnvelopeSchema = z.object({ data: z.unknown() });
import { err, ok, type Result } from '@/lib/shared-types/result';
import type { ApiClientError } from './errors';

export interface ApiRequestOptions {
  readonly signal?: AbortSignal;
}

/**
 * Typed GET against the same-origin `/api/v1` API. The response body is
 * validated with Zod — callers never receive unvalidated data. Requests are
 * same-origin only; no credentials are attached in Sprint 0.1.
 */
export async function apiGet<S extends z.ZodType>(
  path: `/${string}`,
  dataSchema: S,
  options: ApiRequestOptions = {},
): Promise<Result<z.output<S>, ApiClientError>> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_PATH}${path}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      ...(options.signal ? { signal: options.signal } : {}),
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    return err({ kind: 'network', message: cause instanceof Error ? cause.message : 'Network request failed' });
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return err({ kind: 'invalid_response', message: `Expected JSON (HTTP ${String(response.status)})` });
  }

  if (!response.ok) {
    const parsedError = apiErrorBodySchema.safeParse(body);
    if (parsedError.success) {
      const { code, message, requestId } = parsedError.data.error;
      return err({ kind: 'http', status: response.status, code, message, ...(requestId ? { requestId } : {}) });
    }
    return err({ kind: 'http', status: response.status, code: 'unknown', message: '' });
  }

  // Validate the envelope, then the payload, so callers only ever see schema-checked data.
  const envelope = successEnvelopeSchema.safeParse(body);
  if (!envelope.success) return err({ kind: 'invalid_response', message: 'Missing `data` envelope' });
  const parsed = dataSchema.safeParse(envelope.data.data);
  if (!parsed.success) return err({ kind: 'invalid_response', message: parsed.error.message });
  return ok(parsed.data);
}
