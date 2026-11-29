import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_SHELL_PREFERENCES,
  readStoredPreferences,
  SHELL_PREFERENCES_STORAGE_KEY,
  ShellPreferencesContext,
  type ShellPreferences,
} from './shellPreferences';

function safeStorage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined; // Storage can be blocked by browser privacy settings.
  }
}

export function ShellPreferencesProvider({ children }: { readonly children: ReactNode }) {
  const [preferences, setPreferences] = useState<ShellPreferences>(() => readStoredPreferences(safeStorage()));

  const persist = useCallback((next: ShellPreferences) => {
    setPreferences(next);
    try {
      safeStorage()?.setItem(SHELL_PREFERENCES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Persisting is best-effort; the in-memory preference still applies.
    }
  }, []);

  const value = useMemo(
    () => ({
      preferences,
      setSidebarCollapsed: (sidebarCollapsed: boolean) => {
        persist({ ...preferences, sidebarCollapsed });
      },
      resetPreferences: () => {
        try {
          safeStorage()?.removeItem(SHELL_PREFERENCES_STORAGE_KEY);
        } catch {
          // ignore
        }
        setPreferences(DEFAULT_SHELL_PREFERENCES);
      },
    }),
    [preferences, persist],
  );

  return <ShellPreferencesContext.Provider value={value}>{children}</ShellPreferencesContext.Provider>;
}
