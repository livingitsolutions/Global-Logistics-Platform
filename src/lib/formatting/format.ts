/**
 * Locale-aware formatting helpers. All user-facing numbers and dates go
 * through these so locale/time-zone support can be introduced per
 * organization later without touching components.
 */
const DEFAULT_LOCALE = 'en-US';

export function formatInteger(value: number, locale: string = DEFAULT_LOCALE): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
}

export function formatPercent(fraction: number, locale: string = DEFAULT_LOCALE): string {
  return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(fraction);
}

/** Formats an ISO timestamp as a short date + time in UTC (operational records are UTC until org time zones exist). */
export function formatDateTimeUtc(iso: string, locale: string = DEFAULT_LOCALE): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return `${new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
  }).format(date)} UTC`;
}

export function formatShortDateUtc(iso: string, locale: string = DEFAULT_LOCALE): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
}

/** Safe share calculation; returns 0 when the total is 0. */
export function share(part: number, total: number): number {
  return total > 0 ? part / total : 0;
}
