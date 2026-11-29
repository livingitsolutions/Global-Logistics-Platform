import type { RequestContext } from '../application/requestContext';
import { createRouter } from './router';
import { v1Routes } from './v1';

/** Platform-neutral API entry point: (Request, RequestContext) => Response. */
export const handleApiRequest: (request: Request, context: RequestContext) => Promise<Response> = createRouter('/api', v1Routes);
