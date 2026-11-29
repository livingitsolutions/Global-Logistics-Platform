import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { EmptyState } from './States';

export interface Column<Row> {
  readonly key: string;
  readonly header: string;
  readonly cell: (row: Row) => ReactNode;
  readonly align?: 'start' | 'end';
  /** Hide below the `md` breakpoint to keep narrow screens readable. */
  readonly hideOnMobile?: boolean;
  /** Render this column's cell as the row header (`<th scope="row">`). */
  readonly isRowHeader?: boolean;
}

export interface DataTableProps<Row> {
  readonly columns: readonly Column<Row>[];
  readonly rows: readonly Row[];
  readonly getRowKey: (row: Row) => string;
  /** Accessible table caption (visually hidden unless `showCaption`). */
  readonly caption: string;
  readonly showCaption?: boolean;
  readonly empty?: ReactNode;
  readonly className?: string;
}

/** Semantic, horizontally scrollable data table. Presentation only — sorting/paging arrive with real data sources. */
export function DataTable<Row>({ columns, rows, getRowKey, caption, showCaption = false, empty, className }: DataTableProps<Row>) {
  if (rows.length === 0) {
    return <>{empty ?? <EmptyState title="No records" description="There is nothing to show yet." />}</>;
  }

  return (
    // Focusable, labelled scroll region so keyboard users can scroll wide tables (axe: scrollable-region-focusable).
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required for keyboard access to an overflowing region
    <div role="region" aria-label={caption} tabIndex={0} className={cn('overflow-x-auto focus-visible:focus-ring', className)}>
      <table className="w-full border-collapse text-left text-sm">
        <caption className={showCaption ? 'px-4 py-2 text-left text-xs text-neutral-500' : 'sr-only'}>{caption}</caption>
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-25">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'px-4 py-2 text-xs font-medium whitespace-nowrap text-neutral-500',
                  column.align === 'end' && 'text-right',
                  column.hideOnMobile && 'hidden md:table-cell',
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {rows.map((row) => (
            <tr key={getRowKey(row)} className="hover:bg-neutral-25">
              {columns.map((column) => {
                const Cell = column.isRowHeader ? 'th' : 'td';
                return (
                  <Cell
                    key={column.key}
                    {...(column.isRowHeader ? { scope: 'row' } : {})}
                    className={cn(
                      'px-4 py-2.5 align-middle font-normal text-neutral-800',
                      column.align === 'end' && 'text-right',
                      column.hideOnMobile && 'hidden md:table-cell',
                    )}
                  >
                    {column.cell(row)}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
