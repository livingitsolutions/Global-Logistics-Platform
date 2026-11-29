import type { ReactNode } from 'react';
import { Inbox, OctagonAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  readonly title: string;
  readonly description?: ReactNode;
  readonly icon?: ReactNode;
  readonly action?: ReactNode;
  readonly className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-10 text-center', className)}>
      <div aria-hidden="true" className="mb-3 flex size-10 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-neutral-500">
        {icon ?? <Inbox className="size-5" />}
      </div>
      <p className="text-sm font-semibold text-neutral-900">{title}</p>
      {description ? <div className="mt-1 max-w-md text-sm text-neutral-500">{description}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export interface LoadingStateProps {
  readonly label?: string;
  /** Number of skeleton rows to render. */
  readonly rows?: number;
  readonly className?: string;
}

/** Skeleton placeholder announced politely to assistive technology. */
export function LoadingState({ label = 'Loading…', rows = 3, className }: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className={cn('space-y-2.5 p-4', className)}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} aria-hidden="true" className="h-4 animate-pulse rounded-sm bg-neutral-100" style={{ width: `${String(92 - index * 14)}%` }} />
      ))}
    </div>
  );
}

export interface ErrorStateProps {
  readonly title?: string;
  readonly description?: ReactNode;
  readonly action?: ReactNode;
  readonly className?: string;
}

export function ErrorState({ title = 'Something went wrong', description, action, className }: ErrorStateProps) {
  return (
    <div role="alert" className={cn('flex flex-col items-center px-6 py-10 text-center', className)}>
      <div aria-hidden="true" className="mb-3 flex size-10 items-center justify-center rounded-md border border-danger-200 bg-danger-50 text-danger-600">
        <OctagonAlert className="size-5" />
      </div>
      <p className="text-sm font-semibold text-neutral-900">{title}</p>
      {description ? <div className="mt-1 max-w-md text-sm text-neutral-500">{description}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
