import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { z } from 'zod';

import { apiRequest } from '@/api/client';
import { getAccessToken } from '@/auth/supabase';
import { locale } from '@/i18n';

/*
 * Push notifications: permission, the device's Expo push token, and registering it with the API.
 * The server decides what to send (reminders, salon cancellations); see aurora-booking/docs/api.md.
 */

export type PushPermission = 'granted' | 'denied' | 'undetermined' | 'unsupported';

const registeredSchema = z.object({ registered: z.boolean() });

/** Simulators and emulators cannot receive remote notifications. */
export async function getPushPermission(): Promise<PushPermission> {
  if (!Device.isDevice) return 'unsupported';
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined';
}

async function deviceToken(): Promise<string> {
  if (process.env.EXPO_OS === 'android') {
    // Android 13+ shows the permission prompt only once a channel exists.
    await Notifications.setNotificationChannelAsync('bookings', {
      name: 'Bookings',
      // Re-exported through `export *`, which eslint-plugin-import cannot follow (tsc can).
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (!projectId) throw new Error('EAS projectId is missing from app.json');
  return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}

async function sendToken(method: 'PUT' | 'DELETE', token: string) {
  const access = await getAccessToken();
  if (!access) return;
  await apiRequest('/me/push-token', {
    method,
    body: method === 'PUT' ? { token, platform: process.env.EXPO_OS, locale } : { token },
    token: access,
    schema: registeredSchema,
  });
}

/**
 * Asks for permission (the system prompt appears once) and registers this device.
 * Returns the resulting permission.
 */
export async function enablePush(): Promise<PushPermission> {
  if (!Device.isDevice) return 'unsupported';
  await deviceToken().catch(() => null); // creates the Android channel before the prompt
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return status === 'denied' ? 'denied' : 'undetermined';
  await sendToken('PUT', await deviceToken());
  return 'granted';
}

/** After sign-in or app start: registers quietly if the user already allowed notifications. */
export async function registerIfAllowed() {
  try {
    if ((await getPushPermission()) === 'granted') await sendToken('PUT', await deviceToken());
  } catch (error) {
    console.warn('[push] could not register this device', error);
  }
}

/** Before sign-out: this phone should stop getting the account's notifications. */
export async function unregisterPush() {
  try {
    if ((await getPushPermission()) === 'granted') await sendToken('DELETE', await deviceToken());
  } catch (error) {
    console.warn('[push] could not unregister this device', error);
  }
}

/** Only paths inside the app; anything else in a notification is ignored. */
export function notificationPath(data: unknown): string | null {
  const url = (data as { url?: unknown } | null)?.url;
  return typeof url === 'string' && /^\/bookings\/[0-9a-f-]{36}$/.test(url) ? url : null;
}
