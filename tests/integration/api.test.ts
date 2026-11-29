// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { handleApiRequest } from '../../server/api/app';
import { ApiError, jsonData } from '../../server/api/http';
import { createRouter, matchPath } from '../../server/api/router';
import { validateInput } from '../../server/api/validation';
import { requireTenant } from '../../server/application/authorization';
import type { RequestContext } from '../../server/application/requestContext';
import { environmentFromDeployContext, readServerConfig } from '../../server/infrastructure/config/serverEnv';
import { apiErrorBodySchema, healthPayloadSchema } from '@/lib/shared-types/apiContract';

const context = (overrides: Partial<RequestContext> = {}): RequestContext => ({
  requestId: 'req-test',
  environment: 'development',
  principal: null,
  tenant: null,
  log: vi.fn(),
  ...overrides,
});

const call = (path: string, init?: RequestInit, ctx = context()) => handleApiRequest(new Request(`https://lmos.test${path}`, init), ctx);

describe('/api/v1/health', () => {
  it('returns the health payload in a data envelope', async () => {
    const response = await call('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('x-request-id')).toBe('req-test');
    const body = (await response.json()) as { data: unknown };
    expect(healthPayloadSchema.parse(body.data)).toMatchObject({ status: 'ok', apiVersion: 'v1', environment: 'development' });
  });

  it('does not emit CORS headers', async () => {
    const response = await call('/api/v1/health', { headers: { Origin: 'https://evil.example' } });
    expect(response.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('rejects unsupported methods with 405 and Allow', async () => {
    const response = await call('/api/v1/health', { method: 'POST' });
    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('GET');
    expect(apiErrorBodySchema.parse(await response.json()).error.code).toBe('method_not_allowed');
  });
});

describe('API error conventions', () => {
  it('returns a JSON 404 envelope for unknown endpoints', async () => {
    const response = await call('/api/v1/unknown');
    expect(response.status).toBe(404);
    const body = apiErrorBodySchema.parse(await response.json());
    expect(body.error).toEqual({ code: 'not_found', message: 'No API endpoint exists at this path.', requestId: 'req-test' });
  });

  it('hides internal error details from clients and logs them server-side', async () => {
    const log = vi.fn();
    const handle = createRouter('/api', [
      {
        method: 'GET',
        path: '/v1/boom',
        handler: () => {
          throw new Error('database password is hunter2');
        },
      },
    ]);
    const response = await handle(new Request('https://lmos.test/api/v1/boom'), context({ log }));
    expect(response.status).toBe(500);
    const text = await response.text();
    expect(text).not.toContain('hunter2');
    expect(apiErrorBodySchema.parse(JSON.parse(text)).error.code).toBe('internal_error');
    expect(log).toHaveBeenCalledOnce();
  });

  it('extracts and decodes path parameters', async () => {
    const handle = createRouter('/api', [
      { method: 'GET', path: '/v1/items/:id', handler: ({ params, context: ctx }) => jsonData(params, { requestId: ctx.requestId }) },
    ]);
    const response = await handle(new Request('https://lmos.test/api/v1/items/DEMO%2D1'), context());
    expect(await response.json()).toEqual({ data: { id: 'DEMO-1' } });
    expect(matchPath(['api', 'v1', 'items', ':id'], '/api/v1/items')).toBeNull();
  });

  it('turns schema failures into 422 with field details', () => {
    try {
      validateInput(z.object({ reference: z.string().min(3) }), { reference: 'x' });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).status).toBe(422);
      expect(Object.keys((error as ApiError).details ?? {})).toEqual(['reference']);
    }
  });
});

describe('tenant boundary', () => {
  it('rejects tenant-scoped access when no principal or tenant is resolved (Sprint 0.1: always)', () => {
    expect(() => requireTenant(context())).toThrow(expect.objectContaining({ code: 'unauthenticated' }) as Error);
  });
});

describe('server configuration', () => {
  it('maps Netlify deploy contexts', () => {
    expect(environmentFromDeployContext('production')).toBe('production');
    expect(environmentFromDeployContext('deploy-preview')).toBe('preview');
    expect(environmentFromDeployContext('branch-deploy')).toBe('preview');
    expect(environmentFromDeployContext('dev')).toBe('development');
    expect(environmentFromDeployContext(undefined)).toBe('development');
  });

  it('reports invalid variables by name only, never by value', () => {
    expect(() => readServerConfig({ APP_ENVIRONMENT: 'secret-looking-value' }, undefined)).toThrow(/APP_ENVIRONMENT/);
    expect(() => readServerConfig({ APP_ENVIRONMENT: 'secret-looking-value' }, undefined)).not.toThrow(/secret-looking-value/);
  });
});
