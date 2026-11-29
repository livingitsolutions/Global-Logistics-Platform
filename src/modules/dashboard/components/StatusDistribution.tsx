import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatInteger, formatPercent, share } from '@/lib/formatting/format';
import { SHIPMENT_STATUS_META } from '@/modules/shipments/domain/shipmentStatus';
import type { StatusCount } from '../model/selectors';

/** Status counts as labelled magnitude bars (single hue — status identity is carried by the labelled badge). */
export function StatusDistribution({ data }: { readonly data: readonly StatusCount[] }) {
  const total = data.reduce((sum, row) => sum + row.count, 0);
  const max = Math.max(1, ...data.map((row) => row.count));

  return (
    <ul className="space-y-2.5">
      {data.map((row) => {
        const meta = SHIPMENT_STATUS_META[row.status];
        return (
          <li key={row.status} className="flex items-center gap-3 text-sm">
            <span className="w-34 shrink-0">
              <StatusBadge label={meta.label} tone={meta.tone} />
            </span>
            <div aria-hidden="true" className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-neutral-100">
              <div className="h-full rounded-full bg-navy-600" style={{ width: `${String((row.count / max) * 100)}%` }} />
            </div>
            <span className="w-20 shrink-0 text-right text-xs text-neutral-600 tabular">
              <span className="font-medium text-neutral-900">{formatInteger(row.count)}</span> · {formatPercent(share(row.count, total))}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
