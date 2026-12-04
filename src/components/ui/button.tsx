import { ActivityIndicator, Pressable, Text } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
  accessibilityHint?: string;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  testID,
  accessibilityHint,
}: Props) {
  const theme = useTheme();
  const primary = variant === 'primary';
  const inactive = disabled || loading;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => ({
        minHeight: 50,
        borderRadius: 14,
        borderCurve: 'continuous',
        paddingHorizontal: 20,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: primary ? theme.accent : theme.backgroundElement,
        opacity: inactive ? 0.5 : pressed ? 0.8 : 1,
      })}>
      {loading ? (
        <ActivityIndicator color={primary ? theme.accentText : theme.text} />
      ) : (
        <Text
          style={{
            fontSize: 17,
            fontWeight: '600',
            color: primary ? theme.accentText : theme.text,
          }}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}
