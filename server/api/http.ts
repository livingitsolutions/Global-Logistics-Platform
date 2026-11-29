import type { ApiErrorBody, ApiErrorCode, ApiSuccessBody } from '../../src/lib/shared-types/apiContract';

/**
 * HTTP conventions for every `/api/v1` endpoint.
 *
 *  - Success: `{ "data": <payload> }` with an appropriate 2xx status.
 *  - Failure: `{ "error": { code, message, requestId, details? } }`.
 *  - Responses are JSON, never cached, and never include stack traces.
 *  - No CORS headers: the API is same-origin only until a reviewed policy exists.
 */

const STATUS_BY_CODE: Record<ApiErrorCode, number> = {
  bad_request: 400,
  validation_failed: 422,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  method_not_allowed: 405,
  conflict: 409,
  rate_limited: 429,
  internal_error: 500,
  service_unavailable: 503,
};

const BASE_HEADERS: Readonly<Record<string, string>> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

/** Expected, client-safe failure. Anything else thrown is treated as an internal error. */
export class ApiError extends Error {
  override readonly name = 'ApiError';
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly details?: Record<string, string[]>,
    readonly headers?: Record<string, string>,
  ) {
    super(message);
  }

  get status(): number {
    return STATUS_BY_CODE[this.code];
  }
}

export function jsonData(data: unknown, init: { status?: number; requestId: string }): Response {
  const body: ApiSuccessBody<unknown> = { data };
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { ...BASE_HEADERS, 'X-Request-Id': init.requestId },
  });
}

export function jsonError(error: ApiError, requestId: string): Response {
  const body: ApiErrorBody = {
    error: {
      code: error.code,
      message: error.message,
      requestId,
      ...(error.details ? { details: error.details } : {}),
    },
  };
  return new Response(JSON.stringify(body), {
    status: error.status,
    headers: { ...BASE_HEADERS, ...error.headers, 'X-Request-Id': requestId },
  });
}

/** Converts any thrown value into a safe response. Unknown errors are logged server-side only. */
export function toErrorResponse(cause: unknown, requestId: string, log: (message: string, meta: Record<string, unknown>) => void): Response {
  if (cause instanceof ApiError) return jsonError(cause, requestId);
  log('Unhandled API error', { requestId, error: cause instanceof Error ? cause.message : String(cause) });
  return jsonError(new ApiError('internal_error', 'An unexpected error occurred.'), requestId);
}
