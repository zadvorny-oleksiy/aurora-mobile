import { Stack } from 'expo-router';

import { ScreenPlaceholder } from '@/components/screen-placeholder';

export default function HomeScreen() {
  return (
    <>
      <Stack.Title>Aurora Studio</Stack.Title>
      <ScreenPlaceholder
        testID="home-screen"
        body="Services and online booking will appear here."
      />
    </>
  );
}
