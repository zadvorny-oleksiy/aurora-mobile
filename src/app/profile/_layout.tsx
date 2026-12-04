import { Stack } from 'expo-router';

import { tabStackOptions } from '@/constants/navigation';
import { t } from '@/i18n';

export default function ProfileLayout() {
  return (
    <Stack screenOptions={tabStackOptions}>
      <Stack.Screen name="index" options={{ title: t.profile.title, headerLargeTitle: true }} />
      <Stack.Screen name="sign-up" options={{ title: t.signUp.title }} />
    </Stack>
  );
}
