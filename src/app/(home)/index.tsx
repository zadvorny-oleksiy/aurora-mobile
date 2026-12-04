import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';

import { useSalon, useServices } from '@/api/queries';
import { DemoNotice } from '@/components/demo-notice';
import { ListRow } from '@/components/list-row';
import { EmptyState, ErrorState, LoadingState } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { formatDuration, formatPrice } from '@/lib/format';
import { appLocale } from '@/lib/locale';

/** Step 1 of booking: the salon's services. */
export default function HomeScreen() {
  const router = useRouter();
  const services = useServices();
  const salon = useSalon();
  const currency = salon.data?.currency ?? 'EUR';

  return (
    <ScrollView
      testID="home-screen"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: Spacing.three, gap: Spacing.three }}
      refreshControl={
        <RefreshControl
          refreshing={services.isRefetching}
          onRefresh={() => {
            services.refetch();
            salon.refetch();
          }}
        />
      }>
      <DemoNotice />
      <ThemedText themeColor="textSecondary">
        Hair, nails and skin care in the heart of the city. Choose a service to see free times.
      </ThemedText>

      <ThemedText type="smallBold" accessibilityRole="header">
        Services
      </ThemedText>

      {services.data === undefined ? (
        services.error ? (
          <ErrorState message={services.error.message} onRetry={() => services.refetch()} />
        ) : (
          <LoadingState label="Loading services" />
        )
      ) : services.data.length === 0 ? (
        <EmptyState
          title="No services right now"
          message="The salon is not taking online bookings at the moment."
        />
      ) : (
        <View style={{ gap: Spacing.two }}>
          {services.data.map((service) => (
            <ListRow
              key={service.id}
              testID={`service-${service.id}`}
              title={service.name}
              subtitle={[formatDuration(service.durationMin), service.description]
                .filter(Boolean)
                .join(' · ')}
              detail={formatPrice(service.priceCents, currency, appLocale)}
              accessibilityHint="Choose a specialist for this service"
              onPress={() =>
                router.push({
                  pathname: '/service/[serviceId]',
                  params: { serviceId: service.id },
                })
              }
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
