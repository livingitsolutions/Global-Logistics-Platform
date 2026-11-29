import { z } from 'zod';
import { shipmentStatusSchema } from '@/modules/shipments/domain/shipmentStatus';

/** Validation contract for the dashboard shipment filter (client-side, presentation only). */
export const shipmentFilterSchema = z.object({
  query: z.string().trim().max(80, 'Search text must be 80 characters or fewer.'),
  status: z.union([z.literal('all'), shipmentStatusSchema]),
});
export type ShipmentFilterInput = z.input<typeof shipmentFilterSchema>;
