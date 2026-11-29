import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface PanelProps {
  readonly title?: string;
  readonly description?: ReactNode;
  readonly actions?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
  /** Remove body padding (e.g. for edge-to-edge tables). */
  readonly flush?: boolean;
  readonly headingId?: string;
}

/** Bordered content section with an optional header. Rendered as a labelled <section>. */
export function Panel({ title, description, actions, children, className, flush = false, headingId }: PanelProps) {
  const generatedId = useId();
  const titleId = headingId ?? generatedId;
  return (
    <section
      aria-labelledby={title ? titleId : undefined}
      className={cn('rounded-lg border border-neutral-200 bg-white shadow-xs', className)}
    >
      {title ? (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 px-4 py-3">
          <div className="min-w-0">
            <h2 id={titleId} className="text-sm font-semibold text-neutral-900">
              {title}
            </h2>
            {description ? <div className="mt-0.5 text-xs text-neutral-500">{description}</div> : null}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      <div className={flush ? undefined : 'p-4'}>{children}</div>
    </section>
  );
}
