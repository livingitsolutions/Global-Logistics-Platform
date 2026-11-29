import { useEffect, type ReactNode } from 'react';

export interface PageHeaderProps {
  readonly title: string;
  readonly description?: ReactNode;
  readonly eyebrow?: ReactNode;
  readonly actions?: ReactNode;
}

const APP_TITLE = 'LMOS';

/** Page title block. Also sets the document title so every route is announced distinctly. */
export function PageHeader({ title, description, eyebrow, actions }: PageHeaderProps) {
  useEffect(() => {
    document.title = `${title} · ${APP_TITLE}`;
  }, [title]);

  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow ? <div className="mb-1.5 flex items-center gap-2">{eyebrow}</div> : null}
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">{title}</h1>
        {description ? <div className="mt-1 max-w-3xl text-sm text-neutral-500">{description}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
