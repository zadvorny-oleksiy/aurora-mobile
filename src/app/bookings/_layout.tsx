import { Stack } from 'expo-router';

import { tabStackOptions } from '@/constants/navigation';
import { t } from '@/i18n';

export default function BookingsLayout() {
  return (
    <Stack screenOptions={tabStackOptions}>
      <Stack.Screen name="index" options={{ title: t.bookings.title, headerLargeTitle: true }} />
      <Stack.Screen name="[id]/index" options={{ title: t.booking.title }} />
      <Stack.Screen name="[id]/reschedule" options={{ title: t.reschedule.title }} />
    </Stack>
  );
}
