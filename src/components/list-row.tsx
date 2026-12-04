import { SymbolView } from 'expo-symbols';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  subtitle?: string | null;
  /** Short value on the right, e.g. a price. */
  detail?: string;
  onPress: () => void;
  testID?: string;
  accessibilityHint?: string;
};

/** A tappable card row: title, optional subtitle, a value on the right. */
export function ListRow({ title, subtitle, detail, onPress, testID, accessibilityHint }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[title, subtitle, detail].filter(Boolean).join(', ')}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.three,
        padding: Spacing.three,
        minHeight: 64,
        borderRadius: 16,
        borderCurve: 'continuous',
        backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement,
      })}>
      <View style={{ flex: 1, gap: Spacing.half }}>
        <ThemedText type="smallBold" style={{ fontSize: 17, lineHeight: 22 }}>
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {detail ? (
        <ThemedText type="smallBold" style={{ fontVariant: ['tabular-nums'] }}>
          {detail}
        </ThemedText>
      ) : null}
      {process.env.EXPO_OS === 'ios' && (
        <SymbolView
          name="chevron.right"
          size={14}
          weight="semibold"
          tintColor={theme.textSecondary}
        />
      )}
    </Pressable>
  );
}
