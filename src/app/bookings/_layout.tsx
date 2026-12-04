import { Stack } from 'expo-router';

import { tabStackOptions } from '@/constants/navigation';

export default function TabStackLayout() {
  return <Stack screenOptions={{ ...tabStackOptions, headerLargeTitle: true }} />;
}
