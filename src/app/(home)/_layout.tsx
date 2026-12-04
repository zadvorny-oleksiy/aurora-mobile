import { Stack } from 'expo-router';

import { tabStackOptions } from '@/constants/navigation';
import { t } from '@/i18n';

/** Home tab: the catalogue and the booking flow (service → specialist → time → details → done). */
export default function HomeLayout() {
  return (
    <Stack screenOptions={tabStackOptions}>
      <Stack.Screen name="index" options={{ title: t.home.title, headerLargeTitle: true }} />
      <Stack.Screen name="service/[serviceId]" options={{ title: t.staff.title }} />
      <Stack.Screen name="time" options={{ title: t.time.title }} />
      <Stack.Screen name="details" options={{ title: t.details.title }} />
      <Stack.Screen
        name="confirmed/[bookingId]"
        options={{ title: t.confirmed.title, headerBackVisible: false, gestureEnabled: false }}
      />
    </Stack>
  );
}
