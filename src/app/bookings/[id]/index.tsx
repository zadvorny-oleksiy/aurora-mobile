import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, View } from 'react-native';

import { useCancelBooking, useMyBooking, useSalon } from '@/api/queries';
import { useAuth } from '@/auth/auth-provider';
import { BookingSummary } from '@/components/booking-summary';
import { ErrorState, LoadingState, OfflineBanner } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatLongDate, formatTime } from '@/lib/dates';
import { formatPrice } from '@/lib/format';
import { intlLocale, t } from '@/i18n';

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
  const when = t.booking.when(
    formatLongDate(b.startsAt, salon.timeZone, intlLocale),
    formatTime(b.startsAt, salon.timeZone, intlLocale),
  );

  const confirmCancel = () =>
    Alert.alert(t.booking.cancelTitle, t.booking.cancelMessage(b.serviceName, when), [
      { text: t.booking.keep, style: 'cancel' },
      { text: t.booking.cancel, style: 'destructive', onPress: () => cancel.mutate(undefined) },
    ]);

  return (
    <ScrollView
      testID="booking-screen"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: Spacing.three, gap: Spacing.four }}>
      <OfflineBanner hasContent />
      <ThemedText type="smallBold" testID="booking-status">
        {t.bookings.status[b.status]}
      </ThemedText>
      <BookingSummary
        serviceName={b.serviceName}
        staffName={b.staffName}
        startsAt={b.startsAt}
        price={formatPrice(b.priceCents, salon.currency, intlLocale)}
        timeZone={salon.timeZone}
        locale={intlLocale}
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
            title={t.booking.changeTime}
            onPress={() =>
              router.push({ pathname: '/bookings/[id]/reschedule', params: { id: b.id } })
            }
          />
        )}
        {b.canCancel && (
          <Button
            testID="cancel-booking"
            variant="secondary"
            title={t.booking.cancel}
            loading={cancel.isPending}
            onPress={confirmCancel}
          />
        )}
        {b.canCancel && !b.canReschedule && (
          <ThemedText type="small" themeColor="textSecondary">
            {t.booking.movedLimit(salon.maxReschedules)}
          </ThemedText>
        )}
      </View>
    </ScrollView>
  );
}
