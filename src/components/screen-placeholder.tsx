import { ScrollView, StyleSheet } from 'react-native';

import { DemoNotice } from '@/components/demo-notice';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

type Props = {
  body: string;
  testID?: string;
};

/** Temporary screen body used until each tab gets its real content. */
export function ScreenPlaceholder({ body, testID }: Props) {
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      testID={testID}>
      <DemoNotice />
      <ThemedText themeColor="textSecondary">{body}</ThemedText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
  },
});
