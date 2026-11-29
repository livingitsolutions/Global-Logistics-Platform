import { z } from 'zod';

/**
 * Server-only configuration. Values come from the hosting platform's
 * runtime environment (Netlify.env in functions) and are NEVER bundled into
 * browser code. Add new variables here with validation; do not read
 * environment variables ad hoc elsewhere in server code.
 */
const serverEnvSchema = z.object({
  APP_ENVIRONMENT: z.enum(['development', 'preview', 'production']).optional(),
});

export interface ServerConfig {
  readonly environment: 'development' | 'preview' | 'production';
}

/** Maps Netlify deploy contexts to the application's environment names. */
export function environmentFromDeployContext(deployContext: string | undefined): ServerConfig['environment'] {
  switch (deployContext) {
    case 'production':
      return 'production';
    case 'deploy-preview':
    case 'branch-deploy':
      return 'preview';
    default:
      return 'development';
  }
}

export function readServerConfig(source: Record<string, string | undefined>, deployContext: string | undefined): ServerConfig {
  const parsed = serverEnvSchema.safeParse(source);
  if (!parsed.success) {
    // Report variable names only — never values.
    const names = [...new Set(parsed.error.issues.map((issue) => issue.path.join('.')))].join(', ');
    throw new Error(`Invalid server configuration for: ${names}`);
  }
  return { environment: parsed.data.APP_ENVIRONMENT ?? environmentFromDeployContext(deployContext) };
}
