/** Joins class names, skipping falsy values. Deliberately tiny — no dependency needed. */
export function cn(...classes: readonly (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
