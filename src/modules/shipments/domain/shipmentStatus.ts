import { z } from 'zod';
import type { Tone } from '@/components/ui/tone';

/**
 * Shipment lifecycle statuses (initial proposal — to be confirmed with the
 * product owner before the shipments schema is designed). Presentation
 * metadata lives beside the enum so every screen labels statuses the same way.
 */
export const shipmentStatusSchema = z.enum([
  'booked',
  'picked_up',
  'in_transit',
  'customs_hold',
  'out_for_delivery',
  'delivered',
  'exception',
  'cancelled',
]);
export type ShipmentStatus = z.infer<typeof shipmentStatusSchema>;

export const SHIPMENT_STATUS_META: Record<ShipmentStatus, { label: string; tone: Tone; active: boolean }> = {
  booked: { label: 'Booked', tone: 'neutral', active: true },
  picked_up: { label: 'Picked up', tone: 'info', active: true },
  in_transit: { label: 'In transit', tone: 'brand', active: true },
  customs_hold: { label: 'Customs hold', tone: 'warning', active: true },
  out_for_delivery: { label: 'Out for delivery', tone: 'info', active: true },
  delivered: { label: 'Delivered', tone: 'success', active: false },
  exception: { label: 'Exception', tone: 'danger', active: true },
  cancelled: { label: 'Cancelled', tone: 'neutral', active: false },
};

/** Statuses that count as an operational exception requiring attention. */
export const EXCEPTION_STATUSES: ReadonlySet<ShipmentStatus> = new Set(['exception', 'customs_hold']);

export const transportModeSchema = z.enum(['air', 'ocean', 'road', 'courier']);
export type TransportMode = z.infer<typeof transportModeSchema>;

export const TRANSPORT_MODE_LABEL: Record<TransportMode, string> = {
  air: 'Air',
  ocean: 'Ocean',
  road: 'Road',
  courier: 'Courier',
};
