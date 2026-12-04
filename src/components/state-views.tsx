import { ActivityIndicator, View } from 'react-native';

import { useIsOffline } from '@/api/network';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

/**
 * First load of a screen. Offline, nothing is loading (queries wait for the connection), so it
 * says so instead of spinning forever; the data loads by itself once the phone is back online.
 */
export function LoadingState({
  label = t.common.loading,
  offlineAware = true,
}: {
  label?: string;
  /** False for waits that do not need the network, such as reading the saved session. */
  offlineAware?: boolean;
}) {
  const theme = useTheme();
  const offline = useIsOffline();
  if (offlineAware && offline) return <OfflineState />;
  return (
    <View
      style={{ padding: Spacing.five, alignItems: 'center', gap: Spacing.three }}
      accessibilityRole="progressbar"
      accessibilityLabel={label}>
      <ActivityIndicator color={theme.textSecondary} />
    </View>
  );
}

/** A load or save failed. Always offers a way forward. */
export function ErrorState({
  message,
  onRetry,
  title = t.common.couldNotLoad,
}: {
  message: string;
  onRetry?: () => void;
  title?: string;
}) {
  return (
    <View style={{ padding: Spacing.four, gap: Spacing.three, alignItems: 'stretch' }}>
      <ThemedText type="smallBold" style={{ textAlign: 'center' }}>
        {title}
      </ThemedText>
      <ThemedText themeColor="textSecondary" selectable style={{ textAlign: 'center' }}>
        {message}
      </ThemedText>
      {onRetry && <Button title={t.common.tryAgain} variant="secondary" onPress={onRetry} />}
    </View>
  );
}

/** Loaded, but there is nothing to show. Explains why and, if possible, what to do. */
export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message?: string;
  action?: { title: string; onPress: () => void };
}) {
  return (
    <View style={{ padding: Spacing.four, gap: Spacing.two, alignItems: 'stretch' }}>
      <ThemedText type="smallBold" style={{ textAlign: 'center' }}>
        {title}
      </ThemedText>
      {message && (
        <ThemedText themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {message}
        </ThemedText>
      )}
      {action && <Button title={action.title} variant="secondary" onPress={action.onPress} />}
    </View>
  );
}

/** Offline and nothing saved to show. */
export function OfflineState() {
  return (
    <View testID="offline-state" style={{ padding: Spacing.four, gap: Spacing.two }}>
      <ThemedText type="smallBold" style={{ textAlign: 'center' }}>
        {t.offline.title}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={{ textAlign: 'center' }}>
        {t.offline.message}
      </ThemedText>
    </View>
  );
}

/**
 * Shown above saved content while the phone is offline. Without saved content the screen shows
 * OfflineState instead, so the two never appear together.
 */
export function OfflineBanner({ hasContent }: { hasContent: boolean }) {
  const offline = useIsOffline();
  if (!offline || !hasContent) return null;
  return (
    <ThemedView
      testID="offline-banner"
      type="backgroundElement"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        borderRadius: 12,
        borderCurve: 'continuous',
        paddingVertical: Spacing.two,
        paddingHorizontal: Spacing.three,
      }}>
      <ThemedText type="small">{t.offline.banner}</ThemedText>
    </ThemedView>
  );
}
