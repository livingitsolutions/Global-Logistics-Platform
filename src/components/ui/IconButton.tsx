import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '@/lib/cn';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'> {
  /** Required accessible name — icon-only controls must always be labelled. */
  readonly label: string;
  readonly icon: ReactNode;
  readonly tone?: 'light' | 'dark';
  readonly ref?: Ref<HTMLButtonElement>;
}

export function IconButton({ label, icon, tone = 'light', className, type = 'button', ref, ...rest }: IconButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex size-9 shrink-0 items-center justify-center rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-55',
        tone === 'light'
          ? 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:focus-ring'
          : 'text-navy-300 hover:bg-navy-800 hover:text-white focus-visible:focus-ring-inverse',
        className,
      )}
      {...rest}
    >
      <span aria-hidden="true" className="inline-flex">{icon}</span>
    </button>
  );
}
