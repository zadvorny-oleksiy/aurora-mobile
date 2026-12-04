import { Stack } from 'expo-router';

import { tabStackOptions } from '@/constants/navigation';

export default function ProfileLayout() {
  return (
    <Stack screenOptions={tabStackOptions}>
      <Stack.Screen name="index" options={{ title: 'Profile', headerLargeTitle: true }} />
      <Stack.Screen name="sign-up" options={{ title: 'Create account' }} />
    </Stack>
  );
}
