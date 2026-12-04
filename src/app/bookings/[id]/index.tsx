import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, View } from 'react-native';

import { useCancelBooking, useMyBooking, useSalon } from '@/api/queries';
import { useAuth } from '@/auth/auth-provider';
import { BookingSummary } from '@/components/booking-summary';
import { ErrorState, LoadingState } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { statusLabel } from '@/lib/bookings';
import { formatLongDate, formatTime } from '@/lib/dates';
import { formatPrice } from '@/lib/format';
import { appLocale } from '@/lib/locale';

export default function BookingScreen() {
  const { session } = useAuth();
  if (!session) return <Redirect href="/bookings" />;
  return <BookingDetails userId={session.user.id} />;
}

function BookingDetails({ userId }: { userId: string }) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const booking = useMyBooking(userId, id);
  const salon = useSalon().data;
  const cancel = useCancelBooking(userId, id);

  if (booking.data === undefined || !salon) {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        {booking.error ? (
          <ErrorState message={booking.error.message} onRetry={() => booking.refetch()} />
        ) : (
          <LoadingState />
        )}
      </ScrollView>
    );
  }

  const b = booking.data;
  const when = `${formatLongDate(b.startsAt, salon.timeZone, appLocale)} at ${formatTime(b.startsAt, salon.timeZone, appLocale)}`;

  const confirmCancel = () =>
    Alert.alert('Cancel this booking?', `${b.serviceName}, ${when}.`, [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Cancel booking', style: 'destructive', onPress: () => cancel.mutate(undefined) },
    ]);

  return (
    <ScrollView
      testID="booking-screen"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: Spacing.three, gap: Spacing.four }}>
      <ThemedText type="smallBold" testID="booking-status">
        {statusLabel[b.status]}
      </ThemedText>
      <BookingSummary
        serviceName={b.serviceName}
        staffName={b.staffName}
        startsAt={b.startsAt}
        price={formatPrice(b.priceCents, salon.currency, appLocale)}
        timeZone={salon.timeZone}
        locale={appLocale}
      />

      {cancel.error ? (
        <ThemedText selectable style={{ color: theme.danger }} accessibilityLiveRegion="polite">
          {cancel.error.message}
        </ThemedText>
      ) : null}

      <View style={{ gap: Spacing.two }}>
        {b.canReschedule && (
          <Button
            testID="reschedule"
            title="Change time"
            onPress={() =>
              router.push({ pathname: '/bookings/[id]/reschedule', params: { id: b.id } })
            }
          />
        )}
        {b.canCancel && (
          <Button
            testID="cancel-booking"
            variant="secondary"
            title="Cancel booking"
            loading={cancel.isPending}
            onPress={confirmCancel}
          />
        )}
        {b.canCancel && !b.canReschedule && (
          <ThemedText type="small" themeColor="textSecondary">
            This booking has been moved {salon.maxReschedules} times, the most allowed online. To
            change it again, please contact the salon.
          </ThemedText>
        )}
      </View>
    </ScrollView>
  );
}
