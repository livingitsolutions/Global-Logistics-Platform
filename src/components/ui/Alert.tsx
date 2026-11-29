import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, OctagonAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const STYLE: Record<AlertTone, string> = {
  info: 'border-info-200 bg-info-50 text-info-700',
  success: 'border-success-200 bg-success-50 text-success-700',
  warning: 'border-warning-200 bg-warning-50 text-warning-700',
  danger: 'border-danger-200 bg-danger-50 text-danger-700',
};

const ICON: Record<AlertTone, ReactNode> = {
  info: <Info className="size-4" />,
  success: <CheckCircle2 className="size-4" />,
  warning: <AlertTriangle className="size-4" />,
  danger: <OctagonAlert className="size-4" />,
};

export interface AlertProps {
  readonly tone?: AlertTone;
  readonly title: string;
  readonly children?: ReactNode;
  readonly className?: string;
  /** `alert` interrupts assistive tech; use only for errors that need immediate attention. */
  readonly role?: 'note' | 'status' | 'alert';
}

export function Alert({ tone = 'info', title, children, className, role = 'note' }: AlertProps) {
  return (
    <div role={role} className={cn('flex gap-3 rounded-md border px-3 py-2.5 text-sm', STYLE[tone], className)}>
      <span aria-hidden="true" className="mt-0.5 shrink-0">{ICON[tone]}</span>
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        {children ? <div className="mt-0.5 text-neutral-700">{children}</div> : null}
      </div>
    </div>
  );
}
