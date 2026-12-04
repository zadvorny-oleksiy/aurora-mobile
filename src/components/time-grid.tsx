import { Pressable, Text, View } from 'react-native';

import type { Slot } from '@/api/schemas';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatTime } from '@/lib/dates';
import { t } from '@/i18n';

type Props = {
  slots: Slot[];
  timeZone: string;
  locale: string;
  onSelect: (slot: Slot) => void;
};

/** Free start times as a wrapping grid of buttons. */
export function TimeGrid({ slots, timeZone, locale, onSelect }: Props) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two }}>
      {slots.map((slot) => {
        const label = formatTime(slot.start, timeZone, locale);
        return (
          <Pressable
            key={slot.start}
            testID={`time-${slot.start}`}
            onPress={() => onSelect(slot)}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityHint={t.time.timeHint}
            style={({ pressed }) => ({
              minWidth: 76,
              minHeight: 44,
              paddingHorizontal: Spacing.three,
              borderRadius: 12,
              borderCurve: 'continuous',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement,
            })}>
            <Text
              style={{
                fontSize: 17,
                fontWeight: '600',
                fontVariant: ['tabular-nums'],
                color: theme.text,
              }}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
