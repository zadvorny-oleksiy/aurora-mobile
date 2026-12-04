import type { Booking } from '@/api/schemas';

/**
 * Splits bookings for the list: upcoming (soonest first) and everything else (newest first).
 * "Upcoming" uses the server's canCancel flag (confirmed and not started), so the app does not
 * re-implement the rule.
 */
export function groupBookings(bookings: Booking[]) {
  const upcoming = bookings
    .filter((b) => b.canCancel)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = bookings
    .filter((b) => !b.canCancel)
    .sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  return { upcoming, past };
}

export const statusLabel: Record<Booking['status'], string> = {
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
  no_show: 'Missed',
};
