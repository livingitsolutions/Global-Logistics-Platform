import { z } from 'zod';

/**
 * Wire contract shared by the browser client and the `/api/v1` server.
 * The server (server/api/http.ts) produces these shapes; the client validates
 * every response against them before use. Keep this file free of browser- or
 * server-only imports so both sides can depend on it.
 */

export const API_VERSION = 'v1' as const;
export const API_BASE_PATH = `/api/${API_VERSION}` as const;

export const apiErrorCodeSchema = z.enum([
  'bad_request',
  'validation_failed',
  'unauthenticated',
  'forbidden',
  'not_found',
  'method_not_allowed',
  'conflict',
  'rate_limited',
  'internal_error',
  'service_unavailable',
]);
export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>;

export const apiErrorBodySchema = z.object({
  error: z.object({
    code: apiErrorCodeSchema,
    message: z.string(),
    requestId: z.string().optional(),
    /** Field-level validation messages keyed by dotted path. */
    details: z.record(z.string(), z.array(z.string())).optional(),
  }),
});
export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>;

/** Success envelope: every successful response wraps its payload in `data`. */
export interface ApiSuccessBody<T> {
  readonly data: T;
}

export const healthPayloadSchema = z.object({
  status: z.literal('ok'),
  service: z.string(),
  apiVersion: z.literal(API_VERSION),
  environment: z.string(),
  time: z.iso.datetime(),
});
export type HealthPayload = z.infer<typeof healthPayloadSchema>;
