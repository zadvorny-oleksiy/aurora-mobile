import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';

import { ApiError } from '@/api/client';
import { useMoveOptions, useMyBooking, useRescheduleBooking, useSalon } from '@/api/queries';
import type { Salon, Slot } from '@/api/schemas';
import { useAuth } from '@/auth/auth-provider';
import { DateStrip } from '@/components/date-strip';
import { EmptyState, ErrorState, LoadingState, OfflineBanner } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { TimeGrid } from '@/components/time-grid';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dayParts, daysFrom, formatLongDate, formatTime, todayIn } from '@/lib/dates';
import { intlLocale, t } from '@/i18n';

export default function RescheduleScreen() {
  const { session } = useAuth();
  const salon = useSalon();
  if (!session) return <Redirect href="/bookings" />;
  if (!salon.data) {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        {salon.error ? (
          <ErrorState message={salon.error.message} onRetry={() => salon.refetch()} />
        ) : (
          <LoadingState />
        )}
      </ScrollView>
    );
  }
  return <MovePicker userId={session.user.id} salon={salon.data} />;
}

function MovePicker({ userId, salon }: { userId: string; salon: Salon }) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const days = daysFrom(todayIn(salon.timeZone), salon.calendarDays);
  const [day, setDay] = useState(days[0]);
  const booking = useMyBooking(userId, id).data;
  const options = useMoveOptions(userId, id, day);
  const move = useRescheduleBooking(userId, id);

  const when = (instant: string) =>
    t.booking.when(
      formatLongDate(instant, salon.timeZone, intlLocale),
      formatTime(instant, salon.timeZone, intlLocale),
    );

  const choose = (slot: Slot) =>
    Alert.alert(t.reschedule.confirmTitle, t.reschedule.confirmMessage(when(slot.start)), [
      { text: t.reschedule.notNow, style: 'cancel' },
      {
        text: t.reschedule.move,
        onPress: () => move.mutate({ startsAt: slot.start }, { onSuccess: () => router.back() }),
      },
    ]);

  const error = move.error instanceof ApiError ? move.error : null;

  return (
    <ScrollView
      testID="reschedule-screen"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingVertical: Spacing.three, gap: Spacing.three }}>
      <OfflineBanner hasContent={options.data !== undefined} />
      {booking && (
        <ThemedText themeColor="textSecondary" style={{ paddingHorizontal: Spacing.three }}>
          {t.reschedule.current(booking.serviceName, booking.staffName, when(booking.startsAt))}
        </ThemedText>
      )}
      <DateStrip days={days} selected={day} onSelect={setDay} locale={intlLocale} />
      <View style={{ paddingHorizontal: Spacing.three, gap: Spacing.three }}>
        <ThemedText type="smallBold" accessibilityRole="header">
          {dayParts(day, intlLocale).long}
        </ThemedText>
        {error ? (
          <ThemedText selectable style={{ color: theme.danger }} accessibilityLiveRegion="polite">
            {error.message}
          </ThemedText>
        ) : null}
        {options.data === undefined ? (
          options.error ? (
            <ErrorState message={options.error.message} onRetry={() => options.refetch()} />
          ) : (
            <LoadingState label={t.time.loading} />
          )
        ) : options.data.length === 0 ? (
          <EmptyState
            title={t.time.emptyTitle}
            message={day === days.at(-1) ? undefined : t.time.tryAnotherDay}
            action={
              day === days.at(-1)
                ? undefined
                : { title: t.common.nextDay, onPress: () => setDay(days[days.indexOf(day) + 1]) }
            }
          />
        ) : (
          <TimeGrid
            slots={options.data}
            timeZone={salon.timeZone}
            locale={intlLocale}
            onSelect={choose}
          />
        )}
      </View>
    </ScrollView>
  );
}
