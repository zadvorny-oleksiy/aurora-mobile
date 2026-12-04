import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';

import { ApiError } from '@/api/client';
import { useMyBookings, useSalon } from '@/api/queries';
import type { Booking } from '@/api/schemas';
import { useAuth } from '@/auth/auth-provider';
import { ListRow } from '@/components/list-row';
import { EmptyState, ErrorState, LoadingState } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { groupBookings, statusLabel } from '@/lib/bookings';
import { formatLongDate, formatTime } from '@/lib/dates';
import { appLocale } from '@/lib/locale';

export default function BookingsScreen() {
  const router = useRouter();
  const { session, isLoading: authLoading } = useAuth();
  const bookings = useMyBookings(session?.user.id ?? null);
  const timeZone = useSalon().data?.timeZone;

  const content = () => {
    if (authLoading) return <LoadingState />;
    if (!session) {
      return (
        <EmptyState
          title="Sign in to see your bookings"
          message="Move or cancel them here and get reminders before each visit."
          action={{ title: 'Sign in', onPress: () => router.navigate('/profile') }}
        />
      );
    }
    if (bookings.data === undefined || !timeZone) {
      if (bookings.error) {
        const expired = bookings.error instanceof ApiError && bookings.error.status === 401;
        return (
          <ErrorState
            title={expired ? 'Please sign in again' : 'Could not load'}
            message={bookings.error.message}
            onRetry={() => (expired ? router.navigate('/profile') : bookings.refetch())}
          />
        );
      }
      return <LoadingState label="Loading your bookings" />;
    }
    if (bookings.data.length === 0) {
      return (
        <EmptyState
          title="No bookings yet"
          message="Bookings you make while signed in appear here."
          action={{ title: 'Book an appointment', onPress: () => router.navigate('/') }}
        />
      );
    }

    const { upcoming, past } = groupBookings(bookings.data);
    const row = (b: Booking) => (
      <ListRow
        key={b.id}
        testID={`booking-${b.id}`}
        title={b.serviceName}
        subtitle={`${formatLongDate(b.startsAt, timeZone, appLocale)}, ${formatTime(b.startsAt, timeZone, appLocale)} · ${b.staffName}`}
        detail={b.status === 'confirmed' ? undefined : statusLabel[b.status]}
        onPress={() => router.push({ pathname: '/bookings/[id]', params: { id: b.id } })}
      />
    );
    return (
      <>
        {bookings.error && (
          <ThemedText type="small" themeColor="textSecondary">
            Could not refresh. Showing saved bookings.
          </ThemedText>
        )}
        <Section title="Upcoming">
          {upcoming.length ? (
            upcoming.map(row)
          ) : (
            <ThemedText themeColor="textSecondary">No upcoming bookings.</ThemedText>
          )}
        </Section>
        {past.length > 0 && <Section title="Past and cancelled">{past.map(row)}</Section>}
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
