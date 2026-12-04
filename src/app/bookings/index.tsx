import { Stack } from 'expo-router';

import { ScreenPlaceholder } from '@/components/screen-placeholder';

export default function BookingsScreen() {
  return (
    <>
      <Stack.Title>My bookings</Stack.Title>
      <ScreenPlaceholder
        testID="bookings-screen"
        body="Sign in to see, reschedule and cancel your bookings."
      />
    </>
  );
}
