import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { enablePush, getPushPermission, type PushPermission } from '@/notifications/push';
import { t } from '@/i18n';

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
        {t.reminders.title}
      </ThemedText>
      <ThemedText themeColor="textSecondary">{t.reminders[permission]}</ThemedText>
      {error ? (
        <ThemedText type="small" themeColor="textSecondary" selectable>
          {error}
        </ThemedText>
      ) : null}
      {permission === 'undetermined' && (
        <Button
          testID="enable-reminders"
          title={t.reminders.turnOn}
          loading={busy}
          onPress={async () => {
            setBusy(true);
            setError(null);
            try {
              setPermission(await enablePush());
            } catch {
              setError(t.reminders.failed);
            } finally {
              setBusy(false);
            }
          }}
        />
      )}
      {(permission === 'denied' || permission === 'granted') && (
        <Button
          variant="secondary"
          title={t.reminders.settings}
          onPress={() => void Linking.openSettings()}
        />
      )}
    </View>
  );
}
