import { ActivityIndicator, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** First load of a screen. */
export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  const theme = useTheme();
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
  title = 'Could not load',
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
      {onRetry && <Button title="Try again" variant="secondary" onPress={onRetry} />}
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
