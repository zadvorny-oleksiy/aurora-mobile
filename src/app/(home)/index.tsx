import { useRouter } from 'expo-router';
import { RefreshControl, ScrollView, View } from 'react-native';

import { useSalon, useServices } from '@/api/queries';
import { DemoNotice } from '@/components/demo-notice';
import { ListRow } from '@/components/list-row';
import { EmptyState, ErrorState, LoadingState, OfflineBanner } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { formatDuration, formatPrice } from '@/lib/format';
import { intlLocale, t } from '@/i18n';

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
      <OfflineBanner hasContent={services.data !== undefined} />
      <DemoNotice />
      <ThemedText themeColor="textSecondary">{t.home.intro}</ThemedText>

      <ThemedText type="smallBold" accessibilityRole="header">
        {t.home.services}
      </ThemedText>

      {services.data === undefined ? (
        services.error ? (
          <ErrorState message={services.error.message} onRetry={() => services.refetch()} />
        ) : (
          <LoadingState label={t.home.loading} />
        )
      ) : services.data.length === 0 ? (
        <EmptyState title={t.home.emptyTitle} message={t.home.emptyMessage} />
      ) : (
        <View style={{ gap: Spacing.two }}>
          {services.data.map((service) => (
            <ListRow
              key={service.id}
              testID={`service-${service.id}`}
              title={service.name}
              subtitle={[
                formatDuration(service.durationMin, t.common.duration),
                service.description,
              ]
                .filter(Boolean)
                .join(' · ')}
              detail={formatPrice(service.priceCents, currency, intlLocale)}
              accessibilityHint={t.home.serviceHint}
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
