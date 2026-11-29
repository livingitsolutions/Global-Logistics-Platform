import { describe, expect, it } from 'vitest';
import { syntheticDashboardSource, SYNTHETIC_SNAPSHOT_TIME } from '@/modules/dashboard/fixtures/syntheticDashboard';
import {
  computeDailyCreated,
  computeMetrics,
  computeStatusDistribution,
  filterShipments,
  recentShipments,
} from '@/modules/dashboard/model/selectors';
import type { DashboardShipment, DashboardSnapshot } from '@/modules/dashboard/model/snapshot';

const shipment = (overrides: Partial<DashboardShipment>): DashboardShipment => ({
  reference: 'DEMO-SH-1',
  customerName: 'Test Co (demo)',
  origin: 'Manila, PH',
  destination: 'Los Angeles, US',
  mode: 'ocean',
  status: 'in_transit',
  createdAt: '2026-11-27T10:00:00.000Z',
  updatedAt: '2026-11-27T10:00:00.000Z',
  ...overrides,
});

const snapshot = (shipments: DashboardShipment[]): DashboardSnapshot => ({
  provenance: 'synthetic',
  generatedAt: '2026-11-28T12:00:00.000Z',
  shipments,
  bookings: [
    { reference: 'DEMO-BK-1', customerName: 'A', lane: 'X → Y', mode: 'air', status: 'pending_review', requestedAt: '2026-11-28T00:00:00.000Z' },
    { reference: 'DEMO-BK-2', customerName: 'A', lane: 'X → Y', mode: 'air', status: 'awaiting_documents', requestedAt: '2026-11-28T00:00:00.000Z' },
    { reference: 'DEMO-BK-3', customerName: 'A', lane: 'X → Y', mode: 'air', status: 'confirmed', requestedAt: '2026-11-28T00:00:00.000Z' },
  ],
});

describe('dashboard selectors', () => {
  it('computes metrics from records', () => {
    const metrics = computeMetrics(
      snapshot([
        shipment({ reference: 'a', status: 'in_transit' }),
        shipment({ reference: 'b', status: 'delivered' }),
        shipment({ reference: 'c', status: 'exception' }),
        shipment({ reference: 'd', status: 'customs_hold' }),
        shipment({ reference: 'e', status: 'cancelled' }),
      ]),
    );
    expect(metrics).toEqual({ totalShipments: 5, activeShipments: 3, pendingBookings: 2, inTransit: 1, delivered: 1, exceptions: 2 });
  });

  it('produces a full status distribution including zero counts', () => {
    const distribution = computeStatusDistribution([shipment({ status: 'delivered' })]);
    expect(distribution).toHaveLength(8);
    expect(distribution.find((row) => row.status === 'delivered')?.count).toBe(1);
    expect(distribution.find((row) => row.status === 'booked')?.count).toBe(0);
  });

  it('buckets created shipments per UTC day, oldest first', () => {
    const daily = computeDailyCreated(
      snapshot([shipment({ createdAt: '2026-11-28T01:00:00.000Z' }), shipment({ createdAt: '2026-11-28T23:00:00.000Z' }), shipment({ createdAt: '2026-11-26T05:00:00.000Z' })]),
      3,
    );
    expect(daily).toEqual([
      { date: '2026-11-26', count: 1 },
      { date: '2026-11-27', count: 0 },
      { date: '2026-11-28', count: 2 },
    ]);
  });

  it('filters by status and free text, and sorts recent first', () => {
    const rows = [
      shipment({ reference: 'DEMO-1', destination: 'Hamburg, DE', updatedAt: '2026-11-01T00:00:00.000Z' }),
      shipment({ reference: 'DEMO-2', status: 'delivered', updatedAt: '2026-11-03T00:00:00.000Z' }),
      shipment({ reference: 'DEMO-3', updatedAt: '2026-11-02T00:00:00.000Z' }),
    ];
    expect(filterShipments(rows, { query: 'hamburg', status: 'all' }).map((r) => r.reference)).toEqual(['DEMO-1']);
    expect(filterShipments(rows, { query: '', status: 'delivered' }).map((r) => r.reference)).toEqual(['DEMO-2']);
    expect(recentShipments(rows, 2).map((r) => r.reference)).toEqual(['DEMO-2', 'DEMO-3']);
  });
});

describe('synthetic dashboard fixture', () => {
  it('is deterministic, flagged as synthetic and uses DEMO references only', async () => {
    const first = await syntheticDashboardSource.load();
    const second = await syntheticDashboardSource.load();
    expect(first).toEqual(second);
    expect(first.provenance).toBe('synthetic');
    expect(first.generatedAt).toBe(SYNTHETIC_SNAPSHOT_TIME);
    expect(first.shipments.every((s) => s.reference.startsWith('DEMO-') && s.customerName.endsWith('(demo)'))).toBe(true);
    expect(first.bookings.every((b) => b.reference.startsWith('DEMO-'))).toBe(true);
  });

  it('never produces timestamps after the snapshot time', async () => {
    const { shipments, generatedAt } = await syntheticDashboardSource.load();
    expect(shipments.every((s) => s.createdAt <= s.updatedAt && s.updatedAt <= generatedAt)).toBe(true);
  });
});

describe('synthetic fixture consistency', () => {
  it('places every shipment inside the 14-day activity window so chart and totals agree', async () => {
    const snap = await syntheticDashboardSource.load();
    const daily = computeDailyCreated(snap, 14);
    expect(daily.reduce((sum, d) => sum + d.count, 0)).toBe(snap.shipments.length);
  });
});
