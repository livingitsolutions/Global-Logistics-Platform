import type { ApiErrorCode } from '@/lib/shared-types/apiContract';

/** Normalised client-side view of every way an API call can fail. */
export type ApiClientError =
  | { readonly kind: 'network'; readonly message: string }
  | { readonly kind: 'http'; readonly status: number; readonly code: ApiErrorCode | 'unknown'; readonly message: string; readonly requestId?: string }
  | { readonly kind: 'invalid_response'; readonly message: string };

export function describeApiError(error: ApiClientError): string {
  switch (error.kind) {
    case 'network':
      return 'The service could not be reached. Check your connection and try again.';
    case 'invalid_response':
      return 'The service returned an unexpected response.';
    case 'http':
      return error.message || `The request failed (HTTP ${String(error.status)}).`;
  }
}
