import { Activity, AlertTriangle, CalendarClock, CheckCircle2, Package, Truck } from 'lucide-react';
import { useId } from 'react';
import { MetricCard } from '@/components/shared/MetricCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { SyntheticDataNotice, SyntheticTag } from '@/components/shared/SyntheticDataNotice';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Panel } from '@/components/ui/Panel';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { formatDateTimeUtc, formatInteger, formatPercent, share } from '@/lib/formatting/format';
import { syntheticDashboardSource } from './fixtures/syntheticDashboard';
import { computeDailyCreated, computeMetrics, computeStatusDistribution } from './model/selectors';
import type { DashboardDataSource, DashboardSnapshot } from './model/snapshot';
import { useDashboardSnapshot } from './model/useDashboardSnapshot';
import { RecentBookingsPanel } from './components/RecentBookingsPanel';
import { RecentShipmentsPanel } from './components/RecentShipmentsPanel';
import { ShipmentActivityChart } from './components/ShipmentActivityChart';
import { StatusDistribution } from './components/StatusDistribution';

const ACTIVITY_DAYS = 14;

export interface DashboardPageProps {
  /** Injectable for tests and for the future live data source. */
  readonly source?: DashboardDataSource;
}

export function DashboardPage({ source = syntheticDashboardSource }: DashboardPageProps) {
  const { state, retry } = useDashboardSnapshot(source);

  return (
    <Container>
      <PageHeader
        title="Dashboard"
        eyebrow={<Badge tone="brand">Preview</Badge>}
        description="Operational overview of shipments, bookings and exceptions."
      />
      {state.status === 'loading' ? (
        <Panel>
          <LoadingState label="Loading dashboard…" rows={5} />
        </Panel>
      ) : state.status === 'error' ? (
        <Panel>
          <ErrorState
            title="The dashboard could not be loaded"
            description={state.message}
            action={
              <Button variant="primary" onClick={retry}>
                Try again
              </Button>
            }
          />
        </Panel>
      ) : (
        <DashboardContent snapshot={state.snapshot} />
      )}
    </Container>
  );
}

function DashboardContent({ snapshot }: { readonly snapshot: DashboardSnapshot }) {
  const metrics = computeMetrics(snapshot);
  const metricsHeadingId = useId();
  const activityHeadingId = useId();
  const statusHeadingId = useId();

  return (
    <>
      {snapshot.provenance === 'synthetic' ? <SyntheticDataNotice generatedAtLabel={formatDateTimeUtc(snapshot.generatedAt)} /> : null}

      <section aria-labelledby={metricsHeadingId} className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <h2 id={metricsHeadingId} className="text-sm font-semibold text-neutral-900">
            Key figures
          </h2>
          {snapshot.provenance === 'synthetic' ? <SyntheticTag /> : null}
        </div>
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <MetricCard label="Total shipments" value={formatInteger(metrics.totalShipments)} icon={<Package className="size-3.5" />} hint="Last 14 days" />
          <MetricCard
            label="Active shipments"
            value={formatInteger(metrics.activeShipments)}
            tone="brand"
            icon={<Activity className="size-3.5" />}
            hint={`${formatPercent(share(metrics.activeShipments, metrics.totalShipments))} of total`}
          />
          <MetricCard label="Pending bookings" value={formatInteger(metrics.pendingBookings)} tone="info" icon={<CalendarClock className="size-3.5" />} hint="Review or documents" />
          <MetricCard label="In transit" value={formatInteger(metrics.inTransit)} tone="brand" icon={<Truck className="size-3.5" />} hint="Moving between hubs" />
          <MetricCard label="Delivered" value={formatInteger(metrics.delivered)} tone="success" icon={<CheckCircle2 className="size-3.5" />} hint="Completed shipments" />
          <MetricCard label="Exceptions" value={formatInteger(metrics.exceptions)} tone="danger" icon={<AlertTriangle className="size-3.5" />} hint="Exceptions and customs holds" />
        </dl>
      </section>

      <div className="mb-6 grid gap-4 xl:grid-cols-5">
        <Panel title="Shipment activity" headingId={activityHeadingId} description="Shipments created per day (UTC)" actions={<SyntheticTag />} className="xl:col-span-3">
          <ShipmentActivityChart data={computeDailyCreated(snapshot, ACTIVITY_DAYS)} />
        </Panel>
        <Panel title="Status distribution" headingId={statusHeadingId} description="All shipments in the snapshot" actions={<SyntheticTag />} className="xl:col-span-2">
          <StatusDistribution data={computeStatusDistribution(snapshot.shipments)} />
        </Panel>
      </div>

      <div className="grid gap-4 2xl:grid-cols-5">
        <div className="min-w-0 2xl:col-span-3">
          <RecentShipmentsPanel shipments={snapshot.shipments} />
        </div>
        <div className="min-w-0 2xl:col-span-2">
          <RecentBookingsPanel bookings={snapshot.bookings} />
        </div>
      </div>
    </>
  );
}
