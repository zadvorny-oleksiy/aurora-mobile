import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

/** Aurora Studio is fictional: every screen that shows the salon says so. */
export function DemoNotice() {
  return (
    <ThemedView type="backgroundElement" style={styles.box} accessibilityRole="text">
      <ThemedText type="small" themeColor="textSecondary">
        Portfolio demo. Aurora Studio is a fictional salon, and no real appointments are made.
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
