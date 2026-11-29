import { API_VERSION, type HealthPayload } from '../../../src/lib/shared-types/apiContract';
import { jsonData } from '../http';
import type { RouteDefinition } from '../router';

/**
 * Liveness check. Reports only that the API runtime responds. It deliberately
 * exposes no configuration, versions of dependencies, or secrets, and does
 * not check database connectivity (no database is connected in Sprint 0.1).
 */
export const healthRoute: RouteDefinition = {
  method: 'GET',
  path: '/v1/health',
  handler: ({ context }) => {
    const payload: HealthPayload = {
      status: 'ok',
      service: 'lmos-api',
      apiVersion: API_VERSION,
      environment: context.environment,
      time: new Date().toISOString(),
    };
    return jsonData(payload, { requestId: context.requestId });
  },
};
