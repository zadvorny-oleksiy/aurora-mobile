import { Stack } from 'expo-router';

import { ScreenPlaceholder } from '@/components/screen-placeholder';

export default function ProfileScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Profile' }} />
      <ScreenPlaceholder testID="profile-screen" body="Account, language and notifications." />
    </>
  );
}
