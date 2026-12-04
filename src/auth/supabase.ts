import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { AppState } from 'react-native';

import { createChunkedStorage } from '@/auth/chunked-storage';
import { getEnv } from '@/lib/env';

const { supabaseUrl, supabasePublishableKey } = getEnv();

/**
 * Supabase is used for sign-in only (email + password, the same accounts as the website). Data
 * goes through the REST API. The session lives in the keychain/keystore, never in AsyncStorage.
 */
export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: createChunkedStorage(SecureStore),
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

// Refresh the access token only while the app is in the foreground.
AppState.addEventListener('change', (state) => {
  if (state === 'active') supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});

/** A valid access token for the API (refreshed first if it has expired), or null when signed out. */
export async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
