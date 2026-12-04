import type { ComponentProps } from 'react';
import type { Stack } from 'expo-router';

type ScreenOptions = NonNullable<ComponentProps<typeof Stack>['screenOptions']>;

/**
 * Header style shared by every tab's stack. On iOS the header is translucent and screens scroll
 * under it (ScrollViews use contentInsetAdjustmentBehavior="automatic"); on Android it is a normal
 * opaque app bar, because Android has no automatic content inset.
 */
export const tabStackOptions: ScreenOptions = {
  headerTransparent: process.env.EXPO_OS === 'ios',
  headerBackButtonDisplayMode: 'minimal',
};
