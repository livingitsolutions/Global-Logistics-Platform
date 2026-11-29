import type { ReactNode } from 'react';
import { ShellPreferencesProvider } from './ShellPreferencesProvider';

/**
 * Composition root for client-side providers. Future providers (auth session,
 * organization context, query cache) are added here — never inside pages.
 */
export function AppProviders({ children }: { readonly children: ReactNode }) {
  return <ShellPreferencesProvider>{children}</ShellPreferencesProvider>;
}
