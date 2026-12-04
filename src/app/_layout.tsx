import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import Constants from 'expo-constants';
import { DarkTheme, DefaultTheme, ThemeProvider, type Theme } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useState } from 'react';
import { useColorScheme } from 'react-native';

import { startNetworkSync } from '@/api/network';
import { createPersistOptions } from '@/api/persist';
import { createQueryClient } from '@/api/query-client';
import { AuthProvider } from '@/auth/auth-provider';
import { Colors } from '@/constants/theme';
import { useNotificationObserver } from '@/notifications/use-notification-observer';
import { locale, t } from '@/i18n';

startNetworkSync();
// Saved answers are in the language they were asked in: a new language or app version starts clean.
const persistOptions = createPersistOptions(`${Constants.expoConfig?.version ?? 'dev'}-${locale}`);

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
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      <AuthProvider>
        <ThemeProvider value={navigationTheme(scheme)}>
          <NativeTabs tintColor={colors.accent}>
            <NativeTabs.Trigger name="(home)">
              <NativeTabs.Trigger.Label>{t.tabs.home}</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon sf="sparkles" md="spa" />
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="bookings">
              <NativeTabs.Trigger.Label>{t.tabs.bookings}</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="profile">
              <NativeTabs.Trigger.Label>{t.tabs.profile}</NativeTabs.Trigger.Label>
              <NativeTabs.Trigger.Icon sf="person.crop.circle" md="account_circle" />
            </NativeTabs.Trigger>
          </NativeTabs>
        </ThemeProvider>
      </AuthProvider>
    </PersistQueryClientProvider>
  );
}
