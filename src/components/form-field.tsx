import { TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = TextInputProps & {
  label: string;
  /** Messages from the server for this field. */
  errors?: string[];
};

/** A labelled text field with its error messages under it. */
export function FormField({ label, errors, style, ...input }: Props) {
  const theme = useTheme();
  const error = errors?.join(' ');
  return (
    <View style={{ gap: Spacing.one }}>
      <ThemedText type="smallBold" nativeID={`${input.testID}-label`}>
        {label}
      </ThemedText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error}
        placeholderTextColor={theme.textSecondary}
        style={[
          {
            minHeight: 48,
            paddingHorizontal: Spacing.three,
            borderRadius: 12,
            borderCurve: 'continuous',
            fontSize: 17,
            color: theme.text,
            backgroundColor: theme.backgroundElement,
            borderWidth: error ? 1.5 : 0,
            borderColor: theme.danger,
          },
          style,
        ]}
        {...input}
      />
      {error ? (
        <ThemedText
          type="small"
          selectable
          style={{ color: theme.danger }}
          accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}
