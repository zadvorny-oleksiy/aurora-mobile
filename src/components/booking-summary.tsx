import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { formatLongDate, formatTime } from '@/lib/dates';

type Props = {
  serviceName: string;
  staffName: string;
  startsAt: string;
  price: string;
  timeZone: string;
  locale: string;
};

/** What, who, when, how much: one card. */
export function BookingSummary({
  serviceName,
  staffName,
  startsAt,
  price,
  timeZone,
  locale,
}: Props) {
  const rows: [string, string][] = [
    ['Service', serviceName],
    ['Specialist', staffName],
    ['Date', formatLongDate(startsAt, timeZone, locale)],
    ['Time', formatTime(startsAt, timeZone, locale)],
    ['Price', price],
  ];
  return (
    <ThemedView
      type="backgroundElement"
      style={{
        borderRadius: 16,
        borderCurve: 'continuous',
        padding: Spacing.three,
        gap: Spacing.two,
      }}>
      {rows.map(([label, value]) => (
        <View
          key={label}
          style={{ flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three }}
          accessible
          accessibilityLabel={`${label}: ${value}`}>
          <ThemedText type="small" themeColor="textSecondary">
            {label}
          </ThemedText>
          <ThemedText type="smallBold" selectable style={{ flexShrink: 1, textAlign: 'right' }}>
            {value}
          </ThemedText>
        </View>
      ))}
    </ThemedView>
  );
}
