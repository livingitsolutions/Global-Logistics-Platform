import { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/DataTable';
import { formatInteger, formatShortDateUtc } from '@/lib/formatting/format';
import { cn } from '@/lib/cn';
import type { DailyCount } from '../model/selectors';

/**
 * Single-series column chart of shipments created per day. Built with plain
 * HTML/CSS (no charting dependency). Identity is carried by the title, so no
 * legend is needed; a table view provides the accessible equivalent.
 */
export function ShipmentActivityChart({ data }: { readonly data: readonly DailyCount[] }) {
  const [showTable, setShowTable] = useState(false);
  const tableId = useId();

  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const first = data[0];
  const last = data[data.length - 1];
  const summary =
    first && last
      ? `Column chart of shipments created per day from ${formatShortDateUtc(first.date)} to ${formatShortDateUtc(last.date)}. ` +
        `${formatInteger(total)} in total, peak of ${formatInteger(max)} in one day.`
      : 'No activity data.';

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs text-neutral-500">
          <span className="tabular font-medium text-neutral-800">{formatInteger(total)}</span> shipments created in the last {data.length} days
        </p>
        <Button
          size="sm"
          variant="ghost"
          aria-expanded={showTable}
          aria-controls={tableId}
          onClick={() => {
            setShowTable((value) => !value);
          }}
        >
          {showTable ? 'Show chart' : 'View as table'}
        </Button>
      </div>

      {showTable ? (
        <div id={tableId} className="rounded-md border border-neutral-200">
          <DataTable
            caption="Shipments created per day (synthetic)"
            rows={data}
            getRowKey={(row) => row.date}
            columns={[
              { key: 'date', header: 'Date (UTC)', cell: (row) => formatShortDateUtc(row.date), isRowHeader: true },
              { key: 'count', header: 'Shipments created', align: 'end', cell: (row) => <span className="tabular">{formatInteger(row.count)}</span> },
            ]}
          />
        </div>
      ) : (
        <div id={tableId} className="relative">
          <div role="img" aria-label={summary} className="relative h-44">
            {/* Recessive grid: max, midpoint and baseline (only max and 0 are labelled). */}
            <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between pb-5 pl-7">
              {(['max', 'mid', 'zero'] as const).map((tick) => (
                <div key={tick} className={cn('relative border-t', tick === 'zero' ? 'border-neutral-300' : 'border-dashed border-neutral-200')}>
                  {tick === 'mid' ? null : (
                    <span className="absolute -top-2 -left-7 w-6 text-right text-2xs text-neutral-500 tabular">{tick === 'max' ? max : 0}</span>
                  )}
                </div>
              ))}
            </div>
            <div aria-hidden="true" className="absolute inset-0 flex items-end gap-1 pb-5 pl-8 sm:gap-1.5">
              {data.map((point, index) => (
                <div key={point.date} className="group relative flex h-full flex-1 items-end justify-center">
                  {/* Hover tooltip (pointer users); the table view is the accessible equivalent. */}
                  <div
                    className={cn(
                      'pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs whitespace-nowrap shadow-md group-hover:block',
                      index > data.length / 2 ? 'right-0' : 'left-0',
                    )}
                  >
                    <span className="block text-neutral-500">{formatShortDateUtc(point.date)}</span>
                    <span className="block font-semibold text-neutral-900 tabular">{formatInteger(point.count)} created</span>
                  </div>
                  <div
                    className="w-full max-w-6 rounded-t-sm bg-brand-500 transition-colors group-hover:bg-brand-700"
                    style={{ height: `${String((point.count / max) * 100)}%`, minHeight: point.count > 0 ? '2px' : '0' }}
                  />
                  {index === 0 || index === data.length - 1 || index === Math.floor(data.length / 2) ? (
                    <span className="absolute -bottom-5 text-2xs whitespace-nowrap text-neutral-500">{formatShortDateUtc(point.date)}</span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
