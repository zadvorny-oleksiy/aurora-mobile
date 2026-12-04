import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, ThemeProvider, type Theme } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useState } from 'react';
import { useColorScheme } from 'react-native';

import { createQueryClient } from '@/api/query-client';
import { AuthProvider } from '@/auth/auth-provider';
import { Colors } from '@/constants/theme';
import { useNotificationObserver } from '@/notifications/use-notification-observer';

function navigationTheme(scheme: 'light' | 'dark'): Theme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = Colors[scheme];
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.background,
      text: colors.text,
    },
  };
}

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];
  const [queryClient] = useState(createQueryClient);
  useNotificationObserver();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider value={navigationTheme(scheme)}>
          <NativeTabs tintColor={colors.accent}>
            <NativeTabs.Trigger name="(home)">
              <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon sf="sparkles" md="spa" />
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="bookings">
              <NativeTabs.Trigger.Label>My bookings</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="profile">
              <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon sf="person.crop.circle" md="account_circle" />
            </NativeTabs.Trigger>
          </NativeTabs>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
