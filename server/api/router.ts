import { ApiError, toErrorResponse } from './http';
import type { RequestContext } from '../application/requestContext';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RouteRequest {
  readonly request: Request;
  readonly url: URL;
  readonly params: Readonly<Record<string, string>>;
  readonly context: RequestContext;
}

export type RouteHandler = (input: RouteRequest) => Promise<Response> | Response;

export interface RouteDefinition {
  readonly method: HttpMethod;
  /** Path relative to the API root, e.g. `/v1/shipments/:id`. */
  readonly path: string;
  readonly handler: RouteHandler;
}

interface CompiledRoute extends RouteDefinition {
  readonly segments: readonly string[];
}

function splitPath(path: string): string[] {
  return path.split('/').filter((segment) => segment.length > 0);
}

/** Matches `/v1/items/:id`-style patterns. Returns decoded params or null. */
export function matchPath(segments: readonly string[], pathname: string): Record<string, string> | null {
  const actual = splitPath(pathname);
  if (actual.length !== segments.length) return null;
  const params: Record<string, string> = {};
  for (const [index, expected] of segments.entries()) {
    const value = actual[index];
    if (value === undefined) return null;
    if (expected.startsWith(':')) {
      try {
        params[expected.slice(1)] = decodeURIComponent(value);
      } catch {
        return null;
      }
    } else if (expected !== value) {
      return null;
    }
  }
  return params;
}

/**
 * Minimal, dependency-free router for the modular-monolith API. One Netlify
 * Function serves `/api/*` and dispatches here, keeping routing portable to
 * any Fetch-API runtime (Node, Deno, containers).
 */
export function createRouter(apiRoot: string, routes: readonly RouteDefinition[]) {
  const compiled: CompiledRoute[] = routes.map((route) => ({
    ...route,
    segments: splitPath(`${apiRoot}${route.path}`),
  }));

  return async function handle(request: Request, context: RequestContext): Promise<Response> {
    const url = new URL(request.url);
    try {
      const matches = compiled
        .map((route) => ({ route, params: matchPath(route.segments, url.pathname) }))
        .filter((match): match is { route: CompiledRoute; params: Record<string, string> } => match.params !== null);
      if (matches.length === 0) throw new ApiError('not_found', 'No API endpoint exists at this path.');

      const match = matches.find((candidate) => candidate.route.method === request.method);
      if (!match) {
        const allowed = [...new Set(matches.map((m) => m.route.method))].join(', ');
        throw new ApiError('method_not_allowed', `Method ${request.method} is not allowed.`, undefined, { Allow: allowed });
      }

      return await match.route.handler({ request, url, params: match.params, context });
    } catch (cause) {
      return toErrorResponse(cause, context.requestId, (message, meta) => {
        context.log(message, meta);
      });
    }
  };
}
