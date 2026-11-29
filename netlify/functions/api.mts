import type { Config, Context } from '@netlify/functions';
import { handleApiRequest } from '../../server/api/app';
import { readServerConfig } from '../../server/infrastructure/config/serverEnv';

/**
 * Netlify adapter for the LMOS API. This is the ONLY file that depends on the
 * Netlify Functions runtime; all logic lives in server/ so it can be moved to
 * another Fetch-API host without rewriting handlers.
 */
export default async (request: Request, context: Context): Promise<Response> => {
  const config = readServerConfig(Netlify.env.toObject(), context.deploy.context);
  return handleApiRequest(request, {
    requestId: context.requestId,
    environment: config.environment,
    principal: null,
    tenant: null,
    log: (message, meta) => {
      console.error(JSON.stringify({ level: 'error', message, ...meta }));
    },
  });
};

export const config: Config = {
  path: '/api/*',
};
