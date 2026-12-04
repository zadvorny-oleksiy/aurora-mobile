import { onlineManager } from '@tanstack/react-query';
import { act, screen } from '@testing-library/react-native';

import HomeScreen from '@/app/(home)/index';
import HomeLayout from '@/app/(home)/_layout';
import { shouldPersistQuery } from '@/api/persist';
import { createQueryClient } from '@/api/query-client';

import { mockApi, renderApp } from './test-utils';

const salon = {
  name: 'Aurora Studio',
  demo: true,
  timeZone: 'Europe/Kyiv',
  currency: 'EUR',
  calendarDays: 14,
  maxDaysAhead: 60,
  maxReschedules: 3,
};
const services = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    name: "Women's haircut",
    description: null,
    durationMin: 60,
    priceCents: 4500,
  },
];

afterEach(() => onlineManager.setOnline(true));

test('offline with nothing saved: says so, then loads by itself when back online', async () => {
  onlineManager.setOnline(false);
  const calls = mockApi({
    'GET /salon': () => ({ body: salon }),
    'GET /services': () => ({ body: { services } }),
  });
  await renderApp({ _layout: HomeLayout, index: HomeScreen });

  expect(await screen.findByTestId('offline-state')).toBeTruthy();
  expect(calls).toHaveLength(0);
  expect(screen.queryByTestId('offline-banner')).toBeNull();

  await act(async () => onlineManager.setOnline(true));
  expect(await screen.findByText("Women's haircut")).toBeTruthy();
  expect(screen.queryByTestId('offline-state')).toBeNull();
});

test('offline with saved data: keeps showing it under a banner', async () => {
  mockApi({
    'GET /salon': () => ({ body: salon }),
    'GET /services': () => ({ body: { services } }),
  });
  await renderApp({ _layout: HomeLayout, index: HomeScreen });
  expect(await screen.findByText("Women's haircut")).toBeTruthy();

  await act(async () => onlineManager.setOnline(false));
  expect(screen.getByTestId('offline-banner')).toBeTruthy();
  expect(screen.getByText("Women's haircut")).toBeTruthy();
});

test('saves the catalogue and my bookings, never free times or failed answers', () => {
  const ok = (queryKey: unknown[]) => ({ queryKey, state: { status: 'success' } }) as never;
  expect(shouldPersistQuery(ok(['salon']))).toBe(true);
  expect(shouldPersistQuery(ok(['services']))).toBe(true);
  expect(shouldPersistQuery(ok(['staff', 'svc']))).toBe(true);
  expect(shouldPersistQuery(ok(['me', 'user-1', 'bookings']))).toBe(true);
  expect(shouldPersistQuery(ok(['me', 'user-1', 'booking', 'b1', 'availability', 'd']))).toBe(
    false,
  );
  expect(shouldPersistQuery(ok(['availability', 'svc', 'any', '2030-01-07']))).toBe(false);
  expect(shouldPersistQuery(ok(['booking', 'b1']))).toBe(false);
  expect(shouldPersistQuery({ queryKey: ['services'], state: { status: 'error' } } as never)).toBe(
    false,
  );
});

test('saves fail fast offline instead of waiting silently', () => {
  const defaults = createQueryClient().getDefaultOptions();
  expect(defaults.mutations?.networkMode).toBe('always');
  expect(defaults.mutations?.retry).toBe(false);
});
