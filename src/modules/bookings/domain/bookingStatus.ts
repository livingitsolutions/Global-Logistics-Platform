import { z } from 'zod';
import type { Tone } from '@/components/ui/tone';

/** Booking statuses (initial proposal — subject to product review). */
export const bookingStatusSchema = z.enum(['pending_review', 'awaiting_documents', 'confirmed', 'rejected']);
export type BookingStatus = z.infer<typeof bookingStatusSchema>;

export const BOOKING_STATUS_META: Record<BookingStatus, { label: string; tone: Tone; pending: boolean }> = {
  pending_review: { label: 'Pending review', tone: 'warning', pending: true },
  awaiting_documents: { label: 'Awaiting documents', tone: 'info', pending: true },
  confirmed: { label: 'Confirmed', tone: 'success', pending: false },
  rejected: { label: 'Rejected', tone: 'danger', pending: false },
};
