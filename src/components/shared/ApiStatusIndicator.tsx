import { useEffect, useState } from 'react';
import { apiGet } from '@/lib/api/client';
import { describeApiError } from '@/lib/api/errors';
import { healthPayloadSchema } from '@/lib/shared-types/apiContract';
import { cn } from '@/lib/cn';

type ApiStatus = { state: 'checking' } | { state: 'reachable' } | { state: 'unreachable'; detail: string };

/**
 * Reports whether the `/api/v1/health` endpoint responds with a valid
 * payload. It does not indicate database, auth or integration health.
 */
export function ApiStatusIndicator({ collapsed = false }: { readonly collapsed?: boolean }) {
  const [status, setStatus] = useState<ApiStatus>({ state: 'checking' });

  useEffect(() => {
    const controller = new AbortController();
    apiGet('/health', healthPayloadSchema, { signal: controller.signal })
      .then((result) => {
        setStatus(result.ok ? { state: 'reachable' } : { state: 'unreachable', detail: describeApiError(result.error) });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setStatus({ state: 'unreachable', detail: 'The health check failed unexpectedly.' });
      });
    return () => {
      controller.abort();
    };
  }, []);

  const label =
    status.state === 'checking' ? 'Checking API…' : status.state === 'reachable' ? 'API v1 reachable' : 'API v1 unreachable';
  const title = status.state === 'unreachable' ? `${label}: ${status.detail}` : label;

  return (
    <p role="status" title={title} className="flex items-center gap-2 text-xs text-navy-300">
      <span
        aria-hidden="true"
        className={cn(
          'size-2 shrink-0 rounded-full',
          status.state === 'checking' && 'bg-navy-400',
          status.state === 'reachable' && 'bg-brand-400',
          status.state === 'unreachable' && 'bg-warning-200',
        )}
      />
      <span className={collapsed ? 'sr-only' : undefined}>{label}</span>
    </p>
  );
}
