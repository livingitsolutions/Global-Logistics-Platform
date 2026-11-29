/**
 * Discriminated result type used across the application for operations that
 * can fail in an expected way (validation, network, API errors). Exceptions
 * are reserved for programming errors and truly unexpected failures.
 */
export type Result<T, E> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });
