import { z } from 'zod';
import { bookingStatusSchema } from '@/modules/bookings/domain/bookingStatus';
import { shipmentStatusSchema, transportModeSchema } from '@/modules/shipments/domain/shipmentStatus';

/**
 * Read model consumed by the dashboard. Every snapshot declares its
 * provenance so the UI can never present synthetic figures as real ones.
 * A future sprint will add a `live` source backed by the `/api/v1` API.
 */
export const dataProvenanceSchema = z.enum(['synthetic', 'live']);
export type DataProvenance = z.infer<typeof dataProvenanceSchema>;

export const dashboardShipmentSchema = z.object({
  reference: z.string().min(1),
  customerName: z.string().min(1),
  origin: z.string().min(1),
  destination: z.string().min(1),
  mode: transportModeSchema,
  status: shipmentStatusSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type DashboardShipment = z.infer<typeof dashboardShipmentSchema>;

export const dashboardBookingSchema = z.object({
  reference: z.string().min(1),
  customerName: z.string().min(1),
  lane: z.string().min(1),
  mode: transportModeSchema,
  status: bookingStatusSchema,
  requestedAt: z.iso.datetime(),
});
export type DashboardBooking = z.infer<typeof dashboardBookingSchema>;

export const dashboardSnapshotSchema = z.object({
  provenance: dataProvenanceSchema,
  generatedAt: z.iso.datetime(),
  shipments: z.array(dashboardShipmentSchema),
  bookings: z.array(dashboardBookingSchema),
});
export type DashboardSnapshot = z.infer<typeof dashboardSnapshotSchema>;

export interface DashboardDataSource {
  readonly provenance: DataProvenance;
  load(signal?: AbortSignal): Promise<DashboardSnapshot>;
}
