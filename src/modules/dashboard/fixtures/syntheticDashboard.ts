/**
 * ============================================================================
 *  SYNTHETIC DEMONSTRATION DATA — DEVELOPMENT FIXTURE ONLY
 * ============================================================================
 *  Every record below is generated deterministically from a fixed seed.
 *  Company names are fictitious and references use the `DEMO-` prefix.
 *  Nothing here represents a real customer, shipment, booking or business
 *  metric. Do not use this module as a persistence layer; it will be replaced
 *  by a live data source once the shipments and bookings modules exist.
 * ============================================================================
 */
import type { BookingStatus } from '@/modules/bookings/domain/bookingStatus';
import type { ShipmentStatus, TransportMode } from '@/modules/shipments/domain/shipmentStatus';
import {
  dashboardSnapshotSchema,
  type DashboardBooking,
  type DashboardDataSource,
  type DashboardShipment,
  type DashboardSnapshot,
} from '../model/snapshot';

export const SYNTHETIC_SNAPSHOT_TIME = '2026-11-28T12:00:00.000Z';
const SEED = 20_261_128;
const SHIPMENT_COUNT = 64;
const BOOKING_COUNT = 18;
const DAY_MS = 86_400_000;

/** mulberry32 — small deterministic PRNG so fixtures are stable across runs and tests. */
function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function pick<T>(random: () => number, items: readonly [T, ...T[]]): T {
  return items[Math.floor(random() * items.length)] ?? items[0];
}

const CUSTOMERS = [
  'Kalayaan Cargo Traders (demo)',
  'Northwind Harbor Supply (demo)',
  'Bayside Parcel Collective (demo)',
  'Meridian Home Goods (demo)',
  'Sampaguita Box Express (demo)',
  'Lakeshore Industrial Parts (demo)',
  'Coral Reef Apparel (demo)',
  'Tasman Fresh Exports (demo)',
] as const;

type Lane = readonly [origin: string, destination: string];

const LANES: readonly [Lane, ...Lane[]] = [
  ['Manila, PH', 'Los Angeles, US'],
  ['Rotterdam, NL', 'New York, US'],
  ['Shenzhen, CN', 'Hamburg, DE'],
  ['Dubai, AE', 'Nairobi, KE'],
  ['Toronto, CA', 'Cebu, PH'],
  ['Singapore, SG', 'Sydney, AU'],
  ['London, GB', 'Lagos, NG'],
  ['Mumbai, IN', 'Felixstowe, GB'],
];

const MODES: readonly [TransportMode, ...TransportMode[]] = ['ocean', 'air', 'road', 'courier', 'ocean', 'air'];

// Weighted to resemble a plausible operational mix.
const STATUS_POOL: readonly [ShipmentStatus, ...ShipmentStatus[]] = [
  'booked', 'booked', 'picked_up', 'picked_up', 'in_transit', 'in_transit', 'in_transit', 'in_transit',
  'customs_hold', 'out_for_delivery', 'out_for_delivery', 'delivered', 'delivered', 'delivered',
  'delivered', 'delivered', 'exception', 'cancelled',
];

const BOOKING_STATUS_POOL: readonly [BookingStatus, ...BookingStatus[]] = [
  'pending_review', 'pending_review', 'awaiting_documents', 'confirmed', 'confirmed', 'rejected',
];

function buildSnapshot(): DashboardSnapshot {
  const random = createRandom(SEED);
  const end = Date.parse(SYNTHETIC_SNAPSHOT_TIME);

  const shipments: DashboardShipment[] = Array.from({ length: SHIPMENT_COUNT }, (_, index) => {
    const lane = pick(random, LANES);
    // Snapshot is at 12:00 UTC, so 13 days back stays inside the 14 calendar-day activity window.
    const created = end - Math.floor(random() * 13 * DAY_MS);
    const updated = Math.min(end, created + Math.floor(random() * 4 * DAY_MS));
    return {
      reference: `DEMO-SH-${String(10_400 + index)}`,
      customerName: pick(random, CUSTOMERS),
      origin: lane[0],
      destination: lane[1],
      mode: pick(random, MODES),
      status: pick(random, STATUS_POOL),
      createdAt: new Date(created).toISOString(),
      updatedAt: new Date(updated).toISOString(),
    };
  });

  const bookings: DashboardBooking[] = Array.from({ length: BOOKING_COUNT }, (_, index) => {
    const lane = pick(random, LANES);
    return {
      reference: `DEMO-BK-${String(5_200 + index)}`,
      customerName: pick(random, CUSTOMERS),
      lane: `${lane[0]} → ${lane[1]}`,
      mode: pick(random, MODES),
      status: pick(random, BOOKING_STATUS_POOL),
      requestedAt: new Date(end - Math.floor(random() * 7 * DAY_MS)).toISOString(),
    };
  });

  // Validate the fixture against the same schema a live source must satisfy.
  return dashboardSnapshotSchema.parse({
    provenance: 'synthetic',
    generatedAt: SYNTHETIC_SNAPSHOT_TIME,
    shipments,
    bookings,
  });
}

export const syntheticDashboardSource: DashboardDataSource = {
  provenance: 'synthetic',
  load: () => Promise.resolve(buildSnapshot()),
};
