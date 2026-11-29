import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { Tone } from '@/components/ui/tone';

const ACCENT: Record<Tone, string> = {
  neutral: 'border-l-neutral-300',
  brand: 'border-l-brand-500',
  info: 'border-l-info-600',
  success: 'border-l-success-600',
  warning: 'border-l-warning-600',
  danger: 'border-l-danger-600',
};

export interface MetricCardProps {
  readonly label: string;
  readonly value: string;
  readonly hint?: ReactNode;
  readonly tone?: Tone;
  readonly icon?: ReactNode;
}

/** Compact KPI tile; render inside a <dl>. Values are pre-formatted strings so the card stays presentation-only. */
export function MetricCard({ label, value, hint, tone = 'neutral', icon }: MetricCardProps) {
  return (
    <div className={cn('rounded-lg border border-l-2 border-neutral-200 bg-white px-4 py-3 shadow-xs', ACCENT[tone])}>
      <dt className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
        {icon ? <span aria-hidden="true" className="text-neutral-400">{icon}</span> : null}
        {label}
      </dt>
      <dd className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900 tabular">{value}</dd>
      {hint ? <dd className="mt-0.5 text-xs text-neutral-500">{hint}</dd> : null}
    </div>
  );
}
