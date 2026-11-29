import { z } from 'zod';

/**
 * Client (browser) configuration.
 *
 * Only `VITE_`-prefixed variables are bundled into browser code, and every
 * one of them is PUBLIC. Never add a secret, token or credential here.
 * Server-only configuration lives in server/infrastructure/config.
 */
export const appEnvironmentSchema = z.enum(['development', 'preview', 'production']);
export type AppEnvironment = z.infer<typeof appEnvironmentSchema>;

const clientEnvSchema = z.object({
  VITE_APP_ENVIRONMENT: appEnvironmentSchema.default('development'),
});

export interface ClientConfig {
  readonly environment: AppEnvironment;
  readonly isDevelopmentShell: true;
}

export class ConfigurationError extends Error {
  override readonly name = 'ConfigurationError';
}

export function parseClientConfig(source: Record<string, unknown>): ClientConfig {
  const parsed = clientEnvSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    throw new ConfigurationError(`Invalid client configuration — ${issues}`);
  }
  return {
    environment: parsed.data.VITE_APP_ENVIRONMENT,
    // Sprint 0.1: no authentication or tenancy is active in any environment.
    isDevelopmentShell: true,
  };
}

export const clientConfig: ClientConfig = parseClientConfig(import.meta.env);
