import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { useAvailability, useSalon } from '@/api/queries';
import { DateStrip } from '@/components/date-strip';
import { EmptyState, ErrorState, LoadingState, OfflineBanner } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { TimeGrid } from '@/components/time-grid';
import { Spacing } from '@/constants/theme';
import { dayParts, daysFrom, todayIn } from '@/lib/dates';
import { intlLocale, t } from '@/i18n';

/** Step 3 of booking: a day, then a free time. Times are shown in the salon's time zone. */
export default function ChooseTimeScreen() {
  const { serviceId, staffId } = useLocalSearchParams<{ serviceId: string; staffId: string }>();
  const salon = useSalon();

  if (salon.data === undefined) {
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

  return (
    <TimePicker
      serviceId={serviceId}
      staffId={staffId}
      timeZone={salon.data.timeZone}
      days={daysFrom(todayIn(salon.data.timeZone), salon.data.calendarDays)}
    />
  );
}

function TimePicker({
  serviceId,
  staffId,
  timeZone,
  days,
}: {
  serviceId: string;
  staffId: string;
  timeZone: string;
  days: string[];
}) {
  const router = useRouter();
  const [day, setDay] = useState(days[0]);
  const slots = useAvailability(serviceId, staffId, day);
  const phoneZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <ScrollView
      testID="time-screen"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingVertical: Spacing.three, gap: Spacing.three }}
      refreshControl={
        <RefreshControl refreshing={slots.isRefetching} onRefresh={() => void slots.refetch()} />
      }>
      <OfflineBanner hasContent={slots.data !== undefined} />
      <DateStrip days={days} selected={day} onSelect={setDay} locale={intlLocale} />

      <View style={{ paddingHorizontal: Spacing.three, gap: Spacing.three }}>
        <ThemedText type="smallBold" accessibilityRole="header">
          {dayParts(day, intlLocale).long}
        </ThemedText>
        {phoneZone !== timeZone && (
          <ThemedText type="small" themeColor="textSecondary">
            {t.time.salonZone(timeZone)}
          </ThemedText>
        )}

        {slots.data === undefined ? (
          slots.error ? (
            <ErrorState message={slots.error.message} onRetry={() => slots.refetch()} />
          ) : (
            <LoadingState label={t.time.loading} />
          )
        ) : slots.data.length === 0 ? (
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
            slots={slots.data}
            timeZone={timeZone}
            locale={intlLocale}
            onSelect={(slot) =>
              router.push({
                pathname: '/details',
                params: { serviceId, staffId, startsAt: slot.start },
              })
            }
          />
        )}
      </View>
    </ScrollView>
  );
}
