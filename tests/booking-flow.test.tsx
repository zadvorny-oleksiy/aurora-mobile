import { fireEvent, screen } from '@testing-library/react-native';

import BookingDetails from '@/app/(home)/details';
import ConfirmedScreen from '@/app/(home)/confirmed/[bookingId]';
import HomeScreen from '@/app/(home)/index';
import HomeLayout from '@/app/(home)/_layout';
import ChooseStaff from '@/app/(home)/service/[serviceId]';
import ChooseTime from '@/app/(home)/time';

import { mockApi, renderApp } from './test-utils';

const SERVICE = '00000000-0000-4000-8000-000000000101';
const OLIVIA = '00000000-0000-4000-8000-000000000201';
const START = '2030-01-07T07:00:00.000Z';

const routes = {
  _layout: HomeLayout,
  index: HomeScreen,
  'service/[serviceId]': ChooseStaff,
  time: ChooseTime,
  details: BookingDetails,
  'confirmed/[bookingId]': ConfirmedScreen,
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

const catalogue = {
  'GET /salon': () => ({ body: salon }),
  'GET /services': () => ({
    body: {
      services: [
        {
          id: SERVICE,
          name: "Women's haircut",
          description: 'Cut and style',
          durationMin: 60,
          priceCents: 4500,
        },
      ],
    },
  }),
  'GET /staff': () => ({ body: { staff: [{ id: OLIVIA, name: 'Olivia', bio: null }] } }),
  'GET /availability': () => ({
    body: {
      date: '2030-01-07',
      timeZone: 'Europe/Kyiv',
      slots: [{ start: START, end: '2030-01-07T08:00:00.000Z', staffIds: [OLIVIA] }],
    },
  }),
};

const booking = {
  id: '11111111-1111-4111-8111-111111111111',
  status: 'confirmed',
  startsAt: START,
  endsAt: '2030-01-07T08:00:00.000Z',
  serviceId: SERVICE,
  serviceName: "Women's haircut",
  priceCents: 4500,
  staffId: OLIVIA,
  staffName: 'Olivia',
  rescheduleCount: 0,
  canCancel: true,
  canReschedule: true,
};

describe('booking flow', () => {
  it('shows the services with price and duration', async () => {
    mockApi(catalogue);
    await renderApp(routes);
    expect(await screen.findByText("Women's haircut")).toBeOnTheScreen();
    expect(screen.getByText('€45.00')).toBeOnTheScreen();
    expect(screen.getByText('1 h · Cut and style')).toBeOnTheScreen();
    expect(screen.getByText(/Portfolio demo/)).toBeOnTheScreen();
  });

  it('shows an error with a retry when the services cannot load', async () => {
    mockApi({
      'GET /salon': () => ({ body: salon }),
      'GET /services': () => ({ status: 500, body: {} }),
    });
    await renderApp(routes);
    expect(await screen.findByText('Could not load')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
  });

  it('service → specialist → time → details, with server field errors, then booked', async () => {
    let attempt = 0;
    const calls = mockApi({
      ...catalogue,
      'POST /bookings': () =>
        ++attempt === 1
          ? {
              status: 400,
              body: {
                error: {
                  code: 'validation_failed',
                  message: 'Some fields are invalid.',
                  fields: { customerEmail: ['Enter a valid email address.'] },
                },
              },
            }
          : { status: 201, body: { booking } },
    });
    await renderApp(routes);

    await fireEvent.press(await screen.findByTestId(`service-${SERVICE}`));
    await fireEvent.press(await screen.findByTestId(`staff-${OLIVIA}`));
    await fireEvent.press(await screen.findByTestId(`time-${START}`));

    expect(await screen.findByText('Monday 7 January')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByTestId('field-name'), 'Ann Smith');
    await fireEvent.changeText(screen.getByTestId('field-email'), 'ann@');
    await fireEvent.changeText(screen.getByTestId('field-phone'), '+380 44 123 4567');
    await fireEvent.press(screen.getByTestId('confirm-booking'));

    expect(await screen.findByText('Enter a valid email address.')).toBeOnTheScreen();
    // The form keeps what was typed.
    expect(screen.getByTestId('field-name').props.value).toBe('Ann Smith');

    await fireEvent.changeText(screen.getByTestId('field-email'), 'ann@example.com');
    await fireEvent.press(screen.getByTestId('confirm-booking'));

    expect(await screen.findByText("You're booked")).toBeOnTheScreen();
    expect(calls.filter((c) => c.method === 'POST').at(-1)?.body).toEqual({
      serviceId: SERVICE,
      staffId: OLIVIA,
      startsAt: START,
      customerName: 'Ann Smith',
      customerEmail: 'ann@example.com',
      customerPhone: '+380 44 123 4567',
    });
  });

  it('offers another time when the slot was just taken', async () => {
    mockApi({
      ...catalogue,
      'POST /bookings': () => ({
        status: 409,
        body: {
          error: { code: 'slot_unavailable', message: 'Sorry, this time has just been taken.' },
        },
      }),
    });
    await renderApp(routes, `/details?serviceId=${SERVICE}&staffId=any&startsAt=${START}`);
    await fireEvent.press(await screen.findByTestId('confirm-booking'));
    expect(await screen.findByText('This time was just taken')).toBeOnTheScreen();
    expect(screen.getByTestId('choose-another')).toBeOnTheScreen();
  });
});
