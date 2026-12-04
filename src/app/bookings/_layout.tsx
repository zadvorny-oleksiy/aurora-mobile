import { Stack } from 'expo-router';

import { tabStackOptions } from '@/constants/navigation';

export default function BookingsLayout() {
  return (
    <Stack screenOptions={tabStackOptions}>
      <Stack.Screen name="index" options={{ title: 'My bookings', headerLargeTitle: true }} />
      <Stack.Screen name="[id]/index" options={{ title: 'Booking' }} />
      <Stack.Screen name="[id]/reschedule" options={{ title: 'Choose a new time' }} />
    </Stack>
  );
}
