import { useId, useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Panel } from '@/components/ui/Panel';
import { EmptyState } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { FilterBar, type FilterOption } from '@/components/shared/FilterBar';
import { SyntheticTag } from '@/components/shared/SyntheticDataNotice';
import { formatDateTimeUtc } from '@/lib/formatting/format';
import { parseWithSchema } from '@/lib/validation/parse';
import {
  SHIPMENT_STATUS_META,
  shipmentStatusSchema,
  TRANSPORT_MODE_LABEL,
  type ShipmentStatus,
} from '@/modules/shipments/domain/shipmentStatus';
import { filterShipments, recentShipments } from '../model/selectors';
import { shipmentFilterSchema } from '../model/shipmentFilter';
import type { DashboardShipment } from '../model/snapshot';

type StatusFilter = ShipmentStatus | 'all';

const STATUS_OPTIONS: readonly FilterOption<StatusFilter>[] = [
  { value: 'all', label: 'All statuses' },
  ...shipmentStatusSchema.options.map((status) => ({ value: status, label: SHIPMENT_STATUS_META[status].label })),
];

const RECENT_LIMIT = 10;

export function RecentShipmentsPanel({ shipments }: { readonly shipments: readonly DashboardShipment[] }) {
  const headingId = useId();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');

  const validation = parseWithSchema(shipmentFilterSchema, { query, status });
  const filter = validation.ok ? validation.value : { query: '', status: 'all' as const };
  const rows = recentShipments(filterShipments(shipments, filter), RECENT_LIMIT);

  return (
    <Panel
      title="Recent shipment activity"
      headingId={headingId}
      description={`Latest ${String(RECENT_LIMIT)} updates matching the filter`}
      actions={<SyntheticTag />}
      flush
    >
      <div className="border-b border-neutral-100 px-4 py-3">
        <FilterBar
          query={query}
          onQueryChange={setQuery}
          queryLabel="Filter shipments by reference, customer or location"
          queryPlaceholder="Filter by reference, customer, city"
          queryErrors={validation.ok ? undefined : validation.error['query']}
          filterLabel="Filter by status"
          filterValue={status}
          filterOptions={STATUS_OPTIONS}
          onFilterChange={setStatus}
        />
      </div>
      <DataTable
        caption="Recent shipment activity (synthetic demonstration data)"
        rows={rows}
        getRowKey={(row) => row.reference}
        empty={<EmptyState title="No matching shipments" description="Adjust the search text or status filter." />}
        columns={[
          {
            key: 'reference',
            header: 'Reference',
            isRowHeader: true,
            cell: (row) => <span className="font-mono text-xs font-medium whitespace-nowrap text-neutral-900">{row.reference}</span>,
          },
          { key: 'customer', header: 'Customer', hideOnMobile: true, cell: (row) => row.customerName },
          {
            key: 'lane',
            header: 'Lane',
            cell: (row) => (
              <span className="whitespace-nowrap">
                {row.origin} <span aria-hidden="true" className="text-neutral-400">→</span>
                <span className="sr-only"> to </span> {row.destination}
              </span>
            ),
          },
          { key: 'mode', header: 'Mode', hideOnMobile: true, cell: (row) => TRANSPORT_MODE_LABEL[row.mode] },
          {
            key: 'status',
            header: 'Status',
            cell: (row) => <StatusBadge label={SHIPMENT_STATUS_META[row.status].label} tone={SHIPMENT_STATUS_META[row.status].tone} />,
          },
          {
            key: 'updated',
            header: 'Last update',
            align: 'end',
            hideOnMobile: true,
            cell: (row) => <span className="text-xs whitespace-nowrap text-neutral-500 tabular">{formatDateTimeUtc(row.updatedAt)}</span>,
          },
        ]}
      />
    </Panel>
  );
}
