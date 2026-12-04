import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';

import { ApiError } from '@/api/client';
import { useMyBookings, useSalon } from '@/api/queries';
import type { Booking } from '@/api/schemas';
import { useAuth } from '@/auth/auth-provider';
import { ListRow } from '@/components/list-row';
import { EmptyState, ErrorState, LoadingState, OfflineBanner } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { groupBookings } from '@/lib/bookings';
import { formatLongDate, formatTime } from '@/lib/dates';
import { intlLocale, t } from '@/i18n';

export default function BookingsScreen() {
  const router = useRouter();
  const { session, isLoading: authLoading } = useAuth();
  const bookings = useMyBookings(session?.user.id ?? null);
  const timeZone = useSalon().data?.timeZone;

  const content = () => {
    if (authLoading) return <LoadingState offlineAware={false} />;
    if (!session) {
      return (
        <EmptyState
          title={t.bookings.signInTitle}
          message={t.bookings.signInMessage}
          action={{ title: t.bookings.signIn, onPress: () => router.navigate('/profile') }}
        />
      );
    }
    if (bookings.data === undefined || !timeZone) {
      if (bookings.error) {
        const expired = bookings.error instanceof ApiError && bookings.error.status === 401;
        return (
          <ErrorState
            title={expired ? t.bookings.signInAgain : t.common.couldNotLoad}
            message={bookings.error.message}
            onRetry={() => (expired ? router.navigate('/profile') : bookings.refetch())}
          />
        );
      }
      return <LoadingState label={t.bookings.loading} />;
    }
    if (bookings.data.length === 0) {
      return (
        <EmptyState
          title={t.bookings.emptyTitle}
          message={t.bookings.emptyMessage}
          action={{ title: t.bookings.bookNow, onPress: () => router.navigate('/') }}
        />
      );
    }

    const { upcoming, past } = groupBookings(bookings.data);
    const row = (b: Booking) => (
      <ListRow
        key={b.id}
        testID={`booking-${b.id}`}
        title={b.serviceName}
        subtitle={t.bookings.row(
          formatLongDate(b.startsAt, timeZone, intlLocale),
          formatTime(b.startsAt, timeZone, intlLocale),
          b.staffName,
        )}
        detail={b.status === 'confirmed' ? undefined : t.bookings.status[b.status]}
        onPress={() => router.push({ pathname: '/bookings/[id]', params: { id: b.id } })}
      />
    );
    return (
      <>
        {bookings.error && (
          <ThemedText type="small" themeColor="textSecondary">
            {t.bookings.refreshFailed}
          </ThemedText>
        )}
        <Section title={t.bookings.upcoming}>
          {upcoming.length ? (
            upcoming.map(row)
          ) : (
            <ThemedText themeColor="textSecondary">{t.bookings.noUpcoming}</ThemedText>
          )}
        </Section>
        {past.length > 0 && <Section title={t.bookings.past}>{past.map(row)}</Section>}
      </>
    );
  };

  return (
    <ScrollView
      testID="bookings-screen"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: Spacing.three, gap: Spacing.four }}
      refreshControl={
        session ? (
          <RefreshControl
            refreshing={bookings.isRefetching}
            onRefresh={() => void bookings.refetch()}
          />
        ) : undefined
      }>
      <OfflineBanner hasContent={bookings.data !== undefined} />
      {content()}
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: Spacing.two }}>
      <ThemedText type="smallBold" accessibilityRole="header">
        {title}
      </ThemedText>
      {children}
    </View>
  );
}
