import type { z } from 'zod';
import { err, ok, type Result } from '@/lib/shared-types/result';

/** Field errors keyed by dotted path ("address.postalCode"). `_form` holds root-level errors. */
export type FieldErrors = Record<string, string[]>;

/**
 * Validate unknown input against a Zod schema and return a Result with
 * field-keyed messages suitable for form display. This is the single
 * convention for form and request validation on the client.
 */
export function parseWithSchema<S extends z.ZodType>(schema: S, input: unknown): Result<z.output<S>, FieldErrors> {
  const parsed = schema.safeParse(input);
  if (parsed.success) return ok(parsed.data);
  return err(toFieldErrors(parsed.error));
}

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join('.') : '_form';
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return fieldErrors;
}
