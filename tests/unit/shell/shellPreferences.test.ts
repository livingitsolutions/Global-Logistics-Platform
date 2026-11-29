import { describe, expect, it } from 'vitest';
import { DEFAULT_SHELL_PREFERENCES, readStoredPreferences, SHELL_PREFERENCES_STORAGE_KEY } from '@/app/providers/shellPreferences';

const storageWith = (value: string | null) => ({ getItem: (key: string) => (key === SHELL_PREFERENCES_STORAGE_KEY ? value : null) });

describe('readStoredPreferences', () => {
  it('returns defaults when storage is unavailable or empty', () => {
    expect(readStoredPreferences(undefined)).toEqual(DEFAULT_SHELL_PREFERENCES);
    expect(readStoredPreferences(storageWith(null))).toEqual(DEFAULT_SHELL_PREFERENCES);
  });

  it('reads valid stored values', () => {
    expect(readStoredPreferences(storageWith('{"sidebarCollapsed":true}'))).toEqual({ sidebarCollapsed: true });
  });

  it('ignores malformed or tampered values', () => {
    expect(readStoredPreferences(storageWith('{not json'))).toEqual(DEFAULT_SHELL_PREFERENCES);
    expect(readStoredPreferences(storageWith('{"sidebarCollapsed":"yes"}'))).toEqual(DEFAULT_SHELL_PREFERENCES);
  });
});
