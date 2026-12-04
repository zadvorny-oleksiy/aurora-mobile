import { act, fireEvent, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import BookingsLayout from '@/app/bookings/_layout';
import BookingScreen from '@/app/bookings/[id]/index';
import RescheduleScreen from '@/app/bookings/[id]/reschedule';
import BookingsScreen from '@/app/bookings/index';
import type { Booking } from '@/api/schemas';
import { groupBookings } from '@/lib/bookings';

import { fakeAuth, signedInAs } from './fake-supabase';
import { mockApi, renderApp } from './test-utils';

const routes = {
  'bookings/_layout': BookingsLayout,
  'bookings/index': BookingsScreen,
  'bookings/[id]/index': BookingScreen,
  'bookings/[id]/reschedule': RescheduleScreen,
};

const salon = {
  name: 'Aurora Studio',
  demo: true,
  timeZone: 'Europe/Kyiv',
  currency: 'EUR',
  calendarDays: 14,
  maxDaysAhead: 60,
  maxReschedules: 3,
};

function booking(overrides: Partial<Booking>): Booking {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    status: 'confirmed',
    startsAt: '2030-01-07T07:00:00.000Z',
    endsAt: '2030-01-07T08:00:00.000Z',
    serviceId: '00000000-0000-4000-8000-000000000101',
    serviceName: "Women's haircut",
    priceCents: 4500,
    staffId: '00000000-0000-4000-8000-000000000201',
    staffName: 'Olivia Hart',
    rescheduleCount: 0,
    canCancel: true,
    canReschedule: true,
    ...overrides,
  };
}

const upcoming = booking({});
const past = booking({
  id: '22222222-2222-4222-8222-222222222222',
  status: 'cancelled',
  startsAt: '2026-01-05T07:00:00.000Z',
  serviceName: 'Manicure',
  canCancel: false,
  canReschedule: false,
});

afterEach(() => fakeAuth.setSession(null));

describe('groupBookings', () => {
  it('upcoming soonest first, the rest newest first', () => {
    const later = booking({ id: 'a', startsAt: '2030-02-01T07:00:00.000Z' });
    const { upcoming: up, past: old } = groupBookings([past, later, upcoming]);
    expect(up.map((b) => b.startsAt)).toEqual([upcoming.startsAt, later.startsAt]);
    expect(old).toEqual([past]);
  });
});

describe('My bookings', () => {
  it('asks to sign in when signed out, without calling the API', async () => {
    const calls = mockApi({ 'GET /salon': () => ({ body: salon }) });
    await renderApp(routes, '/bookings');
    expect(await screen.findByText('Sign in to see your bookings')).toBeOnTheScreen();
    expect(calls.some((c) => c.path.startsWith('/me'))).toBe(false);
  });

  it('lists upcoming and past bookings, sending the access token', async () => {
    fakeAuth.setSession(signedInAs());
    const auth: string[] = [];
    mockApi({
      'GET /salon': () => ({ body: salon }),
      'GET /me/bookings': () => ({ body: { bookings: [past, upcoming] } }),
    });
    const fetchSpy = globalThis.fetch as jest.Mock;
    await renderApp(routes, '/bookings');

    expect(await screen.findByText('Upcoming')).toBeOnTheScreen();
    expect(screen.getByText('Past and cancelled')).toBeOnTheScreen();
    expect(screen.getByText('Cancelled')).toBeOnTheScreen();
    expect(screen.getByText('Monday 7 January, 09:00 · Olivia Hart')).toBeOnTheScreen();
    for (const [, init] of fetchSpy.mock.calls) auth.push(init?.headers?.Authorization);
    expect(auth).toContain('Bearer test-token');
  });

  it('cancels a booking after confirming', async () => {
    fakeAuth.setSession(signedInAs());
    const cancelled = booking({ status: 'cancelled', canCancel: false, canReschedule: false });
    const calls = mockApi({
      'GET /salon': () => ({ body: salon }),
      'GET /me/bookings': () => ({ body: { bookings: [upcoming] } }),
      [`GET /me/bookings/${upcoming.id}`]: () => ({ body: { booking: upcoming } }),
      [`POST /me/bookings/${upcoming.id}/cancel`]: () => ({ body: { booking: cancelled } }),
    });
    const alert = jest.spyOn(Alert, 'alert');
    await renderApp(routes, '/bookings');

    await fireEvent.press(await screen.findByTestId(`booking-${upcoming.id}`));
    await fireEvent.press(await screen.findByTestId('cancel-booking'));

    expect(alert).toHaveBeenCalledWith(
      'Cancel this booking?',
      expect.any(String),
      expect.any(Array),
    );
    const buttons = alert.mock.calls[0][2]!;
    await act(async () => buttons.find((b) => b.style === 'destructive')!.onPress!());

    expect(await screen.findByText('Cancelled')).toBeOnTheScreen();
    expect(screen.queryByTestId('cancel-booking')).toBeNull();
    expect(calls.some((c) => c.method === 'POST' && c.path.endsWith('/cancel'))).toBe(true);
  });

  it('moves a booking to a new time after confirming', async () => {
    fakeAuth.setSession(signedInAs());
    const newStart = '2030-01-08T08:00:00.000Z';
    const moved = booking({
      startsAt: newStart,
      endsAt: '2030-01-08T09:00:00.000Z',
      rescheduleCount: 1,
    });
    const calls = mockApi({
      'GET /salon': () => ({ body: salon }),
      'GET /me/bookings': () => ({ body: { bookings: [upcoming] } }),
      [`GET /me/bookings/${upcoming.id}`]: () => ({ body: { booking: upcoming } }),
      [`GET /me/bookings/${upcoming.id}/availability`]: () => ({
        body: {
          date: '2030-01-08',
          timeZone: 'Europe/Kyiv',
          slots: [
            { start: newStart, end: '2030-01-08T09:00:00.000Z', staffIds: [upcoming.staffId] },
          ],
        },
      }),
      [`POST /me/bookings/${upcoming.id}/reschedule`]: () => ({ body: { booking: moved } }),
    });
    const alert = jest.spyOn(Alert, 'alert');
    await renderApp(routes, '/bookings');

    await fireEvent.press(await screen.findByTestId(`booking-${upcoming.id}`));
    await fireEvent.press(await screen.findByTestId('reschedule'));
    await fireEvent.press(await screen.findByTestId(`time-${newStart}`));

    expect(alert).toHaveBeenCalledWith(
      'Move your booking?',
      'New time: Tuesday 8 January at 10:00.',
      expect.any(Array),
    );
    const buttons = alert.mock.calls[0][2]!;
    await act(async () => buttons.find((b) => b.style !== 'cancel')!.onPress!());

    const post = calls.find((c) => c.method === 'POST');
    expect(post).toEqual(
      expect.objectContaining({
        path: `/me/bookings/${upcoming.id}/reschedule`,
        body: { startsAt: newStart },
      }),
    );
    // Back on the booking, which shows the new time.
    expect(await screen.findByTestId('booking-screen')).toBeOnTheScreen();
    expect(await screen.findByText('Tuesday 8 January')).toBeOnTheScreen();
    expect(screen.getByText('10:00')).toBeOnTheScreen();
  });

  it('drops the bookings from memory on sign-out', async () => {
    fakeAuth.setSession(signedInAs());
    mockApi({
      'GET /salon': () => ({ body: salon }),
      'GET /me/bookings': () => ({ body: { bookings: [upcoming] } }),
    });
    await renderApp(routes, '/bookings');
    expect(await screen.findByText("Women's haircut")).toBeOnTheScreen();
    await act(async () => fakeAuth.setSession(null));
    expect(await screen.findByText('Sign in to see your bookings')).toBeOnTheScreen();
    expect(screen.queryByText("Women's haircut")).toBeNull();
  });
});
