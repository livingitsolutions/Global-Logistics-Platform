import { describe, expect, it } from 'vitest';
import { formatDateTimeUtc, formatInteger, formatPercent, formatShortDateUtc, share } from '@/lib/formatting/format';

describe('formatting', () => {
  it('formats integers with grouping', () => {
    expect(formatInteger(12345)).toBe('12,345');
    expect(formatInteger(3.7)).toBe('4');
  });

  it('formats percentages with one decimal', () => {
    expect(formatPercent(0.4721)).toBe('47.2%');
  });

  it('formats UTC timestamps deterministically regardless of local time zone', () => {
    expect(formatDateTimeUtc('2026-11-28T09:05:00.000Z')).toBe('Nov 28, 09:05 UTC');
    expect(formatShortDateUtc('2026-11-28T23:59:00.000Z')).toBe('Nov 28');
  });

  it('returns a dash for invalid dates', () => {
    expect(formatDateTimeUtc('not-a-date')).toBe('—');
    expect(formatShortDateUtc('')).toBe('—');
  });

  it('computes safe shares', () => {
    expect(share(1, 4)).toBe(0.25);
    expect(share(5, 0)).toBe(0);
  });
});
