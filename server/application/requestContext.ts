import type { AuthenticatedPrincipal, TenantContext } from '../domain/tenancy';

/**
 * Per-request context passed to every API handler.
 *
 * Sprint 0.1: `principal` and `tenant` are ALWAYS null — there is no
 * authentication or tenancy. Handlers that will need them must call
 * `requireTenant()` which currently rejects every request. Future sprints will
 * resolve these server-side from a verified session (never from client input
 * such as a header or query parameter alone).
 */
export interface RequestContext {
  readonly requestId: string;
  readonly environment: string;
  readonly principal: AuthenticatedPrincipal | null;
  readonly tenant: TenantContext | null;
  readonly log: (message: string, meta?: Record<string, unknown>) => void;
}
