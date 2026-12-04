import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ScrollView, View } from 'react-native';

import { queryKeys, useSalon } from '@/api/queries';
import type { Booking } from '@/api/schemas';
import { BookingSummary } from '@/components/booking-summary';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice } from '@/lib/format';
import { appLocale } from '@/lib/locale';

/** Step 5: done. The booking comes from the cache filled by the booking request. */
export default function ConfirmedScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const router = useRouter();
  const theme = useTheme();
  const salon = useSalon().data;
  // Put there by useCreateBooking just before navigating here; missing only after an app restart.
  const booking = useQueryClient().getQueryData<Booking>(queryKeys.booking(bookingId));

  return (
    <ScrollView
      testID="confirmed-screen"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: Spacing.three, gap: Spacing.four }}>
      <View style={{ alignItems: 'center', gap: Spacing.two, paddingTop: Spacing.three }}>
        {process.env.EXPO_OS === 'ios' && (
          <SymbolView name="checkmark.circle.fill" size={56} tintColor={theme.accent} />
        )}
        <ThemedText type="subtitle" accessibilityRole="header" style={{ textAlign: 'center' }}>
          You&apos;re booked
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={{ textAlign: 'center' }}>
          We&apos;ve emailed the details and a link to change or cancel the booking.
        </ThemedText>
      </View>

      {booking && salon && (
        <BookingSummary
          serviceName={booking.serviceName}
          staffName={booking.staffName}
          startsAt={booking.startsAt}
          price={formatPrice(booking.priceCents, salon.currency, appLocale)}
          timeZone={salon.timeZone}
          locale={appLocale}
        />
      )}

      <Button testID="done" title="Done" onPress={() => router.dismissAll()} />
    </ScrollView>
  );
}
