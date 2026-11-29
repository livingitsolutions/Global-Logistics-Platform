import type { RouteDefinition } from '../router';
import { healthRoute } from './health';

/** Every `/api/v1` route is registered here. Module routes are added as modules are implemented. */
export const v1Routes: readonly RouteDefinition[] = [healthRoute];
