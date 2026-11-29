import { useId } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Panel } from '@/components/ui/Panel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SyntheticTag } from '@/components/shared/SyntheticDataNotice';
import { formatDateTimeUtc } from '@/lib/formatting/format';
import { BOOKING_STATUS_META } from '@/modules/bookings/domain/bookingStatus';
import { TRANSPORT_MODE_LABEL } from '@/modules/shipments/domain/shipmentStatus';
import { recentBookings } from '../model/selectors';
import type { DashboardBooking } from '../model/snapshot';

export function RecentBookingsPanel({ bookings }: { readonly bookings: readonly DashboardBooking[] }) {
  const headingId = useId();
  const rows = recentBookings(bookings, 6);
  return (
    <Panel title="Recent bookings" headingId={headingId} description="Most recent booking requests" actions={<SyntheticTag />} flush>
      <DataTable
        caption="Recent bookings (synthetic demonstration data)"
        rows={rows}
        getRowKey={(row) => row.reference}
        columns={[
          {
            key: 'reference',
            header: 'Booking',
            isRowHeader: true,
            cell: (row) => (
              <span className="block">
                <span className="block font-mono text-xs font-medium whitespace-nowrap text-neutral-900">{row.reference}</span>
                <span className="block text-xs text-neutral-500">
                  {row.customerName} · {TRANSPORT_MODE_LABEL[row.mode]}
                </span>
              </span>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            cell: (row) => <StatusBadge label={BOOKING_STATUS_META[row.status].label} tone={BOOKING_STATUS_META[row.status].tone} />,
          },
          {
            key: 'requested',
            header: 'Requested',
            align: 'end',
            hideOnMobile: true,
            cell: (row) => <span className="text-xs whitespace-nowrap text-neutral-500 tabular">{formatDateTimeUtc(row.requestedAt)}</span>,
          },
        ]}
      />
    </Panel>
  );
}
