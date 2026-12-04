import { z } from 'zod';

/*
 * Shapes of the Aurora Booking REST API (/api/v1). Every response is checked against these before
 * it reaches a screen, so a server change shows up as a clear error instead of a broken screen.
 * Docs: aurora-booking/docs/api.md
 */

export const salonSchema = z.object({
  name: z.string(),
  demo: z.boolean(),
  timeZone: z.string(),
  currency: z.string(),
  calendarDays: z.number().int().positive(),
  maxDaysAhead: z.number().int().positive(),
  maxReschedules: z.number().int().nonnegative(),
});
export type Salon = z.infer<typeof salonSchema>;

export const serviceSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  durationMin: z.number().int().positive(),
  priceCents: z.number().int().nonnegative(),
});
export type Service = z.infer<typeof serviceSchema>;
export const servicesResponseSchema = z.object({ services: z.array(serviceSchema) });

export const staffMemberSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  bio: z.string().nullable(),
});
export type StaffMember = z.infer<typeof staffMemberSchema>;
export const staffResponseSchema = z.object({ staff: z.array(staffMemberSchema) });

export const slotSchema = z.object({
  start: z.iso.datetime(),
  end: z.iso.datetime(),
  staffIds: z.array(z.uuid()),
});
export type Slot = z.infer<typeof slotSchema>;
export const availabilityResponseSchema = z.object({
  date: z.iso.date(),
  timeZone: z.string(),
  slots: z.array(slotSchema),
});

export const bookingSchema = z.object({
  id: z.uuid(),
  status: z.enum(['confirmed', 'completed', 'cancelled', 'no_show']),
  startsAt: z.iso.datetime(),
  endsAt: z.iso.datetime(),
  serviceId: z.uuid(),
  serviceName: z.string(),
  priceCents: z.number().int().nonnegative(),
  staffId: z.uuid(),
  staffName: z.string(),
  rescheduleCount: z.number().int().nonnegative(),
  canCancel: z.boolean(),
  canReschedule: z.boolean(),
});
export type Booking = z.infer<typeof bookingSchema>;
export const bookingResponseSchema = z.object({ booking: bookingSchema });
export const bookingsResponseSchema = z.object({ bookings: z.array(bookingSchema) });

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string(), z.array(z.string()).optional()).optional(),
  }),
});

/** "any" = let the salon pick any free specialist. */
export type StaffChoice = string | 'any';

export type NewBooking = {
  serviceId: string;
  staffId: StaffChoice;
  startsAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
};
