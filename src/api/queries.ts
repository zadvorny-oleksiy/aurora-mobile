import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiRequest } from '@/api/client';
import {
  availabilityResponseSchema,
  bookingResponseSchema,
  salonSchema,
  servicesResponseSchema,
  staffResponseSchema,
  type Booking,
  type NewBooking,
  type StaffChoice,
} from '@/api/schemas';

export const queryKeys = {
  salon: ['salon'] as const,
  services: ['services'] as const,
  staff: (serviceId: string) => ['staff', serviceId] as const,
  availability: (serviceId: string, staffId: StaffChoice, date: string) =>
    ['availability', serviceId, staffId, date] as const,
  allAvailability: ['availability'] as const,
  booking: (id: string) => ['booking', id] as const,
  myBookings: ['me', 'bookings'] as const,
};

/** Salon settings (time zone, currency, how far ahead one can book). Rarely changes. */
export function useSalon() {
  return useQuery({
    queryKey: queryKeys.salon,
    queryFn: ({ signal }) => apiRequest('/salon', { schema: salonSchema, signal }),
    staleTime: 60 * 60_000,
  });
}

export function useServices() {
  return useQuery({
    queryKey: queryKeys.services,
    queryFn: ({ signal }) => apiRequest('/services', { schema: servicesResponseSchema, signal }),
    select: (data) => data.services,
    staleTime: 10 * 60_000,
  });
}

export function useStaff(serviceId: string) {
  return useQuery({
    queryKey: queryKeys.staff(serviceId),
    queryFn: ({ signal }) =>
      apiRequest(`/staff?serviceId=${encodeURIComponent(serviceId)}`, {
        schema: staffResponseSchema,
        signal,
      }),
    select: (data) => data.staff,
    staleTime: 10 * 60_000,
  });
}

/** Free times on one salon day. Short-lived: other people book all the time. */
export function useAvailability(serviceId: string, staffId: StaffChoice, date: string | null) {
  return useQuery({
    queryKey: queryKeys.availability(serviceId, staffId, date ?? ''),
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ serviceId, staffId, date: date! });
      return apiRequest(`/availability?${query}`, { schema: availabilityResponseSchema, signal });
    },
    select: (data) => data.slots,
    enabled: date !== null,
    staleTime: 30_000,
  });
}

/** Books a time. On success the booking is cached for the confirmation screen. */
export function useCreateBooking(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewBooking) =>
      apiRequest('/bookings', {
        method: 'POST',
        body: input,
        token,
        schema: bookingResponseSchema,
      }).then((data) => data.booking),
    onSuccess: (booking: Booking) => {
      queryClient.setQueryData(queryKeys.booking(booking.id), booking);
      queryClient.invalidateQueries({ queryKey: queryKeys.allAvailability });
      queryClient.invalidateQueries({ queryKey: queryKeys.myBookings });
    },
    onError: () => {
      // A "slot taken" answer means our free times are out of date.
      queryClient.invalidateQueries({ queryKey: queryKeys.allAvailability });
    },
  });
}
