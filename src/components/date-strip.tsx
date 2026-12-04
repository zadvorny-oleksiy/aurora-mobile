import { Pressable, ScrollView, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dayParts } from '@/lib/dates';
import { t } from '@/i18n';

type Props = {
  days: string[];
  selected: string;
  onSelect: (day: string) => void;
  locale: string;
};

/** Horizontally scrolling row of days (salon calendar days, YYYY-MM-DD). */
export function DateStrip({ days, selected, onSelect, locale }: Props) {
  const theme = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: Spacing.two, paddingHorizontal: Spacing.three }}
      accessibilityRole="tablist"
      accessibilityLabel={t.time.chooseDate}>
      {days.map((day) => {
        const parts = dayParts(day, locale);
        const active = day === selected;
        return (
          <Pressable
            key={day}
            testID={`day-${day}`}
            onPress={() => onSelect(day)}
            accessibilityRole="tab"
            accessibilityLabel={parts.long}
            accessibilityState={{ selected: active }}
            style={({ pressed }) => ({
              width: 58,
              paddingVertical: Spacing.two,
              borderRadius: 14,
              borderCurve: 'continuous',
              alignItems: 'center',
              gap: Spacing.half,
              backgroundColor: active
                ? theme.accent
                : pressed
                  ? theme.backgroundSelected
                  : theme.backgroundElement,
            })}>
            <Text style={{ fontSize: 12, color: active ? theme.accentText : theme.textSecondary }}>
              {parts.weekday}
            </Text>
            <Text
              style={{
                fontSize: 20,
                fontWeight: '600',
                fontVariant: ['tabular-nums'],
                color: active ? theme.accentText : theme.text,
              }}>
              {parts.day}
            </Text>
            <Text style={{ fontSize: 12, color: active ? theme.accentText : theme.textSecondary }}>
              {parts.month}
            </Text>
          </Pressable>
        );
      })}
      <View style={{ width: Spacing.one }} />
    </ScrollView>
  );
}
