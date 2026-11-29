import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface FieldControlProps {
  readonly id: string;
  readonly 'aria-describedby'?: string;
  readonly 'aria-invalid'?: true;
}

export interface FormFieldProps {
  readonly label: string;
  readonly hint?: string;
  /** Validation messages from `parseWithSchema` for this field. */
  readonly errors?: readonly string[] | undefined;
  readonly hideLabel?: boolean;
  readonly className?: string;
  /** Render prop that wires id/description/invalid state onto the control. */
  readonly children: (control: FieldControlProps) => ReactNode;
}

/**
 * Label + control + hint + error wrapper. Guarantees every control has a
 * programmatic label and that errors are linked via aria-describedby.
 */
export function FormField({ label, hint, errors, hideLabel = false, className, children }: FormFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const hasErrors = Boolean(errors && errors.length > 0);
  const describedBy = [hint ? hintId : null, hasErrors ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-xs font-medium text-neutral-700'}>
        {label}
      </label>
      {children({
        id,
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
        ...(hasErrors ? { 'aria-invalid': true as const } : {}),
      })}
      {hint ? (
        <p id={hintId} className="text-xs text-neutral-500">
          {hint}
        </p>
      ) : null}
      {hasErrors ? (
        <ul id={errorId} className="text-xs text-danger-700">
          {errors?.map((message) => <li key={message}>{message}</li>)}
        </ul>
      ) : null}
    </div>
  );
}

const CONTROL =
  'h-9 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-900 shadow-xs placeholder:text-neutral-500 ' +
  'focus-visible:border-brand-500 focus-visible:focus-ring aria-invalid:border-danger-600 disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500';

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(CONTROL, className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(CONTROL, 'pr-8', className)} {...props}>
      {children}
    </select>
  );
}
