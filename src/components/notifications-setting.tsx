import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { enablePush, getPushPermission, type PushPermission } from '@/notifications/push';

const texts: Record<PushPermission, string> = {
  granted: 'Reminders are on for this phone: the day before each visit, and if the salon cancels.',
  undetermined: 'Get a reminder the day before each visit, and a message if the salon cancels.',
  denied: 'Notifications are turned off for this app in your phone settings.',
  unsupported: 'Notifications need a real phone; simulators cannot receive them.',
};

/** The "Reminders" part of the profile: current state and the one action that fits it. */
export function NotificationsSetting() {
  const [permission, setPermission] = useState<PushPermission | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    getPushPermission().then(setPermission);
  }, []);

  useEffect(() => {
    refresh();
    // The user may change the permission in Settings and come back.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  if (!permission) return null;

  return (
    <View style={{ gap: Spacing.two }} testID="notifications-setting">
      <ThemedText type="smallBold" accessibilityRole="header">
        Reminders
      </ThemedText>
      <ThemedText themeColor="textSecondary">{texts[permission]}</ThemedText>
      {error ? (
        <ThemedText type="small" themeColor="textSecondary" selectable>
          {error}
        </ThemedText>
      ) : null}
      {permission === 'undetermined' && (
        <Button
          testID="enable-reminders"
          title="Turn on reminders"
          loading={busy}
          onPress={async () => {
            setBusy(true);
            setError(null);
            try {
              setPermission(await enablePush());
            } catch {
              setError('Could not turn on reminders. Please try again.');
            } finally {
              setBusy(false);
            }
          }}
        />
      )}
      {(permission === 'denied' || permission === 'granted') && (
        <Button
          variant="secondary"
          title="Notification settings"
          onPress={() => void Linking.openSettings()}
        />
      )}
    </View>
  );
}
