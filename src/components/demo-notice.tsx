import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { t } from '@/i18n';

/** Aurora Studio is fictional: every screen that shows the salon says so. */
export function DemoNotice() {
  return (
    <ThemedView type="backgroundElement" style={styles.box} accessibilityRole="text">
      <ThemedText type="small" themeColor="textSecondary">
        {t.common.demoNotice}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 12,
    borderCurve: 'continuous',
    padding: Spacing.three,
  },
});
