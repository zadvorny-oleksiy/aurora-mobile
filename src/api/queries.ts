import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiRequest } from '@/api/client';
import { getAccessToken } from '@/auth/supabase';
import {
  availabilityResponseSchema,
  bookingResponseSchema,
  bookingsResponseSchema,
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
  /** Everything under 'me' belongs to the signed-in user and is dropped on sign-out. */
  me: ['me'] as const,
  myBookings: (userId: string) => ['me', userId, 'bookings'] as const,
  myBooking: (userId: string, id: string) => ['me', userId, 'booking', id] as const,
  moveOptions: (userId: string, id: string, date: string) =>
    ['me', userId, 'booking', id, 'availability', date] as const,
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

/**
 * Books a time. When signed in, the booking is linked to the account (it shows up in My bookings).
 * On success the booking is cached for the confirmation screen.
 */
export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewBooking) =>
      apiRequest('/bookings', {
        method: 'POST',
        body: input,
        token: await getAccessToken(),
        schema: bookingResponseSchema,
      }).then((data) => data.booking),
    onSuccess: (booking: Booking) => {
      queryClient.setQueryData(queryKeys.booking(booking.id), booking);
      queryClient.invalidateQueries({ queryKey: queryKeys.allAvailability });
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
    onError: () => {
      // A "slot taken" answer means our free times are out of date.
      queryClient.invalidateQueries({ queryKey: queryKeys.allAvailability });
    },
  });
}

/** The signed-in customer's bookings, newest first. Disabled while signed out. */
export function useMyBookings(userId: string | null) {
  return useQuery({
    queryKey: queryKeys.myBookings(userId ?? ''),
    queryFn: async ({ signal }) =>
      apiRequest('/me/bookings', {
        schema: bookingsResponseSchema,
        token: await getAccessToken(),
        signal,
      }).then((data) => data.bookings),
    enabled: userId !== null,
    staleTime: 15_000,
  });
}

/** One own booking. Starts from the list's copy, so the screen opens instantly. */
export function useMyBooking(userId: string, bookingId: string) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: queryKeys.myBooking(userId, bookingId),
    queryFn: async ({ signal }) =>
      apiRequest(`/me/bookings/${encodeURIComponent(bookingId)}`, {
        schema: bookingResponseSchema,
        token: await getAccessToken(),
        signal,
      }).then((data) => data.booking),
    initialData: () =>
      queryClient
        .getQueryData<Booking[]>(queryKeys.myBookings(userId))
        ?.find((b) => b.id === bookingId),
    staleTime: 15_000,
  });
}

/** Free times to move an own booking to (same service and specialist), on one salon day. */
export function useMoveOptions(userId: string, bookingId: string, date: string) {
  return useQuery({
    queryKey: queryKeys.moveOptions(userId, bookingId, date),
    queryFn: async ({ signal }) =>
      apiRequest(
        `/me/bookings/${encodeURIComponent(bookingId)}/availability?date=${encodeURIComponent(date)}`,
        { schema: availabilityResponseSchema, token: await getAccessToken(), signal },
      ).then((data) => data.slots),
    staleTime: 30_000,
  });
}

function useOwnBookingMutation(userId: string, bookingId: string, action: 'cancel' | 'reschedule') {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body?: { startsAt: string }) =>
      apiRequest(`/me/bookings/${encodeURIComponent(bookingId)}/${action}`, {
        method: 'POST',
        body: body ?? {},
        token: await getAccessToken(),
        schema: bookingResponseSchema,
      }).then((data) => data.booking),
    onSuccess: (booking) => {
      queryClient.setQueryData(queryKeys.myBooking(userId, bookingId), booking);
      queryClient.invalidateQueries({ queryKey: queryKeys.myBookings(userId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.allAvailability });
    },
    onError: () => {
      // The booking or the free times changed on the server: show the current state.
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}

export function useCancelBooking(userId: string, bookingId: string) {
  return useOwnBookingMutation(userId, bookingId, 'cancel');
}

export function useRescheduleBooking(userId: string, bookingId: string) {
  return useOwnBookingMutation(userId, bookingId, 'reschedule');
}
