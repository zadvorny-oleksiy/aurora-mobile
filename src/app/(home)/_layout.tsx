import { Stack } from 'expo-router';

import { tabStackOptions } from '@/constants/navigation';

/** Home tab: the catalogue and the booking flow (service → specialist → time → details → done). */
export default function HomeLayout() {
  return (
    <Stack screenOptions={tabStackOptions}>
      <Stack.Screen name="index" options={{ title: 'Aurora Studio', headerLargeTitle: true }} />
      <Stack.Screen name="service/[serviceId]" options={{ title: 'Choose a specialist' }} />
      <Stack.Screen name="time" options={{ title: 'Choose a time' }} />
      <Stack.Screen name="details" options={{ title: 'Your details' }} />
      <Stack.Screen
        name="confirmed/[bookingId]"
        options={{ title: 'Booked', headerBackVisible: false, gestureEnabled: false }}
      />
    </Stack>
  );
}
