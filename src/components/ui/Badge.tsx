import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { Tone } from './tone';

const TONE: Record<Tone, string> = {
  neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  brand: 'bg-brand-50 text-brand-700 border-brand-100',
  info: 'bg-info-50 text-info-700 border-info-200',
  success: 'bg-success-50 text-success-700 border-success-200',
  warning: 'bg-warning-50 text-warning-700 border-warning-200',
  danger: 'bg-danger-50 text-danger-700 border-danger-200',
};

const DOT: Record<Tone, string> = {
  neutral: 'bg-neutral-500',
  brand: 'bg-brand-600',
  info: 'bg-info-600',
  success: 'bg-success-600',
  warning: 'bg-warning-600',
  danger: 'bg-danger-600',
};

export interface BadgeProps {
  readonly tone?: Tone;
  readonly children: ReactNode;
  /** Show a leading status dot. The text label always carries the meaning (never colour alone). */
  readonly dot?: boolean;
  readonly className?: string;
}

export function Badge({ tone = 'neutral', dot = false, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap',
        TONE[tone],
        className,
      )}
    >
      {dot ? <span aria-hidden="true" className={cn('size-1.5 rounded-full', DOT[tone])} /> : null}
      {children}
    </span>
  );
}
