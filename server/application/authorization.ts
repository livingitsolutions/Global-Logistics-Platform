import { ApiError } from '../api/http';
import type { TenantContext } from '../domain/tenancy';
import type { RequestContext } from './requestContext';

/**
 * Guard for tenant-scoped handlers. In Sprint 0.1 no tenant can be resolved,
 * so this always rejects — it exists so future endpoints cannot accidentally
 * run without tenant scoping.
 */
export function requireTenant(context: RequestContext): TenantContext {
  if (!context.principal) throw new ApiError('unauthenticated', 'Authentication is required.');
  if (!context.tenant) throw new ApiError('forbidden', 'No organization context is available for this request.');
  return context.tenant;
}
