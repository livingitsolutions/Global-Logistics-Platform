import { createContext, useContext } from 'react';
import { z } from 'zod';

/**
 * Presentation-only preferences for the application shell, persisted in
 * localStorage. Contains no personal or business data.
 */
export const shellPreferencesSchema = z.object({
  sidebarCollapsed: z.boolean(),
});
export type ShellPreferences = z.infer<typeof shellPreferencesSchema>;

export const DEFAULT_SHELL_PREFERENCES: ShellPreferences = { sidebarCollapsed: false };
export const SHELL_PREFERENCES_STORAGE_KEY = 'lmos.shell.preferences.v1';

/** Reads and validates stored preferences; any malformed value falls back to defaults. */
export function readStoredPreferences(storage: Pick<Storage, 'getItem'> | undefined): ShellPreferences {
  if (!storage) return DEFAULT_SHELL_PREFERENCES;
  try {
    const raw = storage.getItem(SHELL_PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_SHELL_PREFERENCES;
    const parsed = shellPreferencesSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_SHELL_PREFERENCES;
  } catch {
    return DEFAULT_SHELL_PREFERENCES;
  }
}

export interface ShellPreferencesContextValue {
  readonly preferences: ShellPreferences;
  readonly setSidebarCollapsed: (collapsed: boolean) => void;
  readonly resetPreferences: () => void;
}

export const ShellPreferencesContext = createContext<ShellPreferencesContextValue | null>(null);

export function useShellPreferences(): ShellPreferencesContextValue {
  const value = useContext(ShellPreferencesContext);
  if (!value) throw new Error('useShellPreferences must be used inside <ShellPreferencesProvider>.');
  return value;
}
