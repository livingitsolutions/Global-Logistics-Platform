import { BOOKING_STATUS_META } from '@/modules/bookings/domain/bookingStatus';
import {
  EXCEPTION_STATUSES,
  SHIPMENT_STATUS_META,
  shipmentStatusSchema,
  type ShipmentStatus,
} from '@/modules/shipments/domain/shipmentStatus';
import type { DashboardBooking, DashboardShipment, DashboardSnapshot } from './snapshot';

/** Pure derivations from a snapshot. No React, no I/O — unit tested directly. */

export interface DashboardMetrics {
  readonly totalShipments: number;
  readonly activeShipments: number;
  readonly pendingBookings: number;
  readonly inTransit: number;
  readonly delivered: number;
  readonly exceptions: number;
}

export function computeMetrics(snapshot: DashboardSnapshot): DashboardMetrics {
  const { shipments, bookings } = snapshot;
  return {
    totalShipments: shipments.length,
    activeShipments: shipments.filter((s) => SHIPMENT_STATUS_META[s.status].active).length,
    pendingBookings: bookings.filter((b) => BOOKING_STATUS_META[b.status].pending).length,
    inTransit: shipments.filter((s) => s.status === 'in_transit').length,
    delivered: shipments.filter((s) => s.status === 'delivered').length,
    exceptions: shipments.filter((s) => EXCEPTION_STATUSES.has(s.status)).length,
  };
}

export interface StatusCount {
  readonly status: ShipmentStatus;
  readonly count: number;
}

/** Counts per status, in lifecycle order, including zero counts. */
export function computeStatusDistribution(shipments: readonly DashboardShipment[]): StatusCount[] {
  return shipmentStatusSchema.options.map((status) => ({
    status,
    count: shipments.filter((s) => s.status === status).length,
  }));
}

export interface DailyCount {
  /** ISO date (YYYY-MM-DD, UTC). */
  readonly date: string;
  readonly count: number;
}

/** Shipments created per UTC day for the `days` days ending on the snapshot date (inclusive). */
export function computeDailyCreated(snapshot: DashboardSnapshot, days: number): DailyCount[] {
  const end = new Date(snapshot.generatedAt);
  const endDay = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  const counts = new Map<string, number>();
  for (const shipment of snapshot.shipments) {
    const key = shipment.createdAt.slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const result: DailyCount[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(endDay - offset * 86_400_000).toISOString().slice(0, 10);
    result.push({ date, count: counts.get(date) ?? 0 });
  }
  return result;
}

export function recentShipments(shipments: readonly DashboardShipment[], limit: number): DashboardShipment[] {
  return [...shipments].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, limit);
}

export function recentBookings(bookings: readonly DashboardBooking[], limit: number): DashboardBooking[] {
  return [...bookings].sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)).slice(0, limit);
}

export interface ShipmentFilter {
  readonly query: string;
  readonly status: ShipmentStatus | 'all';
}

/** Client-side filter over already-loaded rows (presentation only). */
export function filterShipments(shipments: readonly DashboardShipment[], filter: ShipmentFilter): DashboardShipment[] {
  const query = filter.query.trim().toLowerCase();
  return shipments.filter((s) => {
    if (filter.status !== 'all' && s.status !== filter.status) return false;
    if (!query) return true;
    return [s.reference, s.customerName, s.origin, s.destination].some((field) => field.toLowerCase().includes(query));
  });
}
