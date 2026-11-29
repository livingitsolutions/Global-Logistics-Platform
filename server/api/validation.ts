import type { z } from 'zod';
import { ApiError } from './http';

/** Validates untrusted input (query, params, body) and raises a 422 with field details on failure. */
export function validateInput<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const parsed = schema.safeParse(input);
  if (parsed.success) return parsed.data;
  const details: Record<string, string[]> = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join('.') : '_root';
    (details[key] ??= []).push(issue.message);
  }
  throw new ApiError('validation_failed', 'The request is invalid.', details);
}

const MAX_JSON_BYTES = 1_000_000;

/** Reads a JSON body with a size cap and content-type check. */
export async function readJsonBody(request: Request): Promise<unknown> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().startsWith('application/json')) {
    throw new ApiError('bad_request', 'Expected an application/json request body.');
  }
  const text = await request.text();
  if (text.length > MAX_JSON_BYTES) throw new ApiError('bad_request', 'Request body is too large.');
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError('bad_request', 'Request body is not valid JSON.');
  }
}
