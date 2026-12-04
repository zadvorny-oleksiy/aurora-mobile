import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

let started = false;

/**
 * Tells TanStack Query when the phone is offline (queries pause, then resume by themselves) and
 * when the app comes back to the foreground (stale data is refreshed). Call once at startup.
 */
export function startNetworkSync() {
  if (started) return;
  started = true;
  onlineManager.setEventListener((setOnline) =>
    // `null` means "not known yet": treat it as online rather than flash an offline message.
    NetInfo.addEventListener((state) => setOnline(state.isConnected !== false)),
  );
  AppState.addEventListener('change', (status) => focusManager.setFocused(status === 'active'));
}

export function useIsOffline() {
  return useSyncExternalStore(onlineManager.subscribe, () => !onlineManager.isOnline());
}
