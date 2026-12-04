import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';

import { ApiError } from '@/api/client';
import { useMoveOptions, useMyBooking, useRescheduleBooking, useSalon } from '@/api/queries';
import type { Salon, Slot } from '@/api/schemas';
import { useAuth } from '@/auth/auth-provider';
import { DateStrip } from '@/components/date-strip';
import { EmptyState, ErrorState, LoadingState } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { TimeGrid } from '@/components/time-grid';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dayParts, daysFrom, formatLongDate, formatTime, todayIn } from '@/lib/dates';
import { appLocale } from '@/lib/locale';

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
    `${formatLongDate(instant, salon.timeZone, appLocale)} at ${formatTime(instant, salon.timeZone, appLocale)}`;

  const choose = (slot: Slot) =>
    Alert.alert('Move your booking?', `New time: ${when(slot.start)}.`, [
      { text: 'Not now', style: 'cancel' },
      {
        text: 'Move',
        onPress: () => move.mutate({ startsAt: slot.start }, { onSuccess: () => router.back() }),
      },
    ]);

  const error = move.error instanceof ApiError ? move.error : null;

  return (
    <ScrollView
      testID="reschedule-screen"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingVertical: Spacing.three, gap: Spacing.three }}>
      {booking && (
        <ThemedText themeColor="textSecondary" style={{ paddingHorizontal: Spacing.three }}>
          {booking.serviceName} with {booking.staffName}. Now: {when(booking.startsAt)}.
        </ThemedText>
      )}
      <DateStrip days={days} selected={day} onSelect={setDay} locale={appLocale} />
      <View style={{ paddingHorizontal: Spacing.three, gap: Spacing.three }}>
        <ThemedText type="smallBold" accessibilityRole="header">
          {dayParts(day, appLocale).long}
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
            <LoadingState label="Loading free times" />
          )
        ) : options.data.length === 0 ? (
          <EmptyState
            title="No free times on this day"
            message={day === days.at(-1) ? undefined : 'Try another day.'}
            action={
              day === days.at(-1)
                ? undefined
                : { title: 'Next day', onPress: () => setDay(days[days.indexOf(day) + 1]) }
            }
          />
        ) : (
          <TimeGrid
            slots={options.data}
            timeZone={salon.timeZone}
            locale={appLocale}
            onSelect={choose}
          />
        )}
      </View>
    </ScrollView>
  );
}
