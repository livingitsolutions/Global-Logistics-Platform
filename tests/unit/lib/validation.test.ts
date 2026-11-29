import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { parseWithSchema } from '@/lib/validation/parse';
import { ConfigurationError, parseClientConfig } from '@/lib/config/env';
import { shipmentFilterSchema } from '@/modules/dashboard/model/shipmentFilter';

describe('parseWithSchema', () => {
  const schema = z.object({ name: z.string().min(2, 'Too short'), address: z.object({ postalCode: z.string().regex(/^\d{4}$/, 'Invalid postal code') }) });

  it('returns the parsed value on success', () => {
    const result = parseWithSchema(schema, { name: 'Ana', address: { postalCode: '1000' } });
    expect(result).toEqual({ ok: true, value: { name: 'Ana', address: { postalCode: '1000' } } });
  });

  it('returns field errors keyed by dotted path', () => {
    const result = parseWithSchema(schema, { name: 'A', address: { postalCode: 'x' } });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error['name']).toEqual(['Too short']);
      expect(result.error['address.postalCode']).toEqual(['Invalid postal code']);
    }
  });

  it('uses _form for root-level errors', () => {
    const result = parseWithSchema(z.string(), 42);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.error)).toEqual(['_form']);
  });
});

describe('shipmentFilterSchema', () => {
  it('trims the query and accepts known statuses', () => {
    expect(shipmentFilterSchema.parse({ query: '  manila ', status: 'in_transit' })).toEqual({ query: 'manila', status: 'in_transit' });
  });

  it('rejects unknown statuses and overlong queries', () => {
    expect(shipmentFilterSchema.safeParse({ query: '', status: 'lost' }).success).toBe(false);
    expect(shipmentFilterSchema.safeParse({ query: 'x'.repeat(81), status: 'all' }).success).toBe(false);
  });
});

describe('parseClientConfig', () => {
  it('defaults to development', () => {
    expect(parseClientConfig({}).environment).toBe('development');
  });

  it('accepts known environments', () => {
    expect(parseClientConfig({ VITE_APP_ENVIRONMENT: 'preview' }).environment).toBe('preview');
  });

  it('throws a ConfigurationError for invalid values', () => {
    expect(() => parseClientConfig({ VITE_APP_ENVIRONMENT: 'staging' })).toThrow(ConfigurationError);
  });
});
