import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { useServices, useStaff } from '@/api/queries';
import { ListRow } from '@/components/list-row';
import { EmptyState, ErrorState, LoadingState } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { formatDuration } from '@/lib/format';

/** Step 2 of booking: a specialist, or "any" for the first one free. */
export default function ChooseStaffScreen() {
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();
  const router = useRouter();
  const staff = useStaff(serviceId);
  const service = useServices().data?.find((s) => s.id === serviceId);

  const choose = (staffId: string) =>
    router.push({ pathname: '/time', params: { serviceId, staffId } });

  return (
    <ScrollView
      testID="staff-screen"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: Spacing.three, gap: Spacing.three }}>
      {service && (
        <>
          <Stack.Screen options={{ title: service.name }} />
          <ThemedText themeColor="textSecondary">
            {formatDuration(service.durationMin)}. Choose who you would like to see.
          </ThemedText>
        </>
      )}

      {staff.data === undefined ? (
        staff.error ? (
          <ErrorState message={staff.error.message} onRetry={() => staff.refetch()} />
        ) : (
          <LoadingState label="Loading specialists" />
        )
      ) : staff.data.length === 0 ? (
        <EmptyState
          title="Nobody offers this service right now"
          action={{ title: 'Back to services', onPress: () => router.back() }}
        />
      ) : (
        <View style={{ gap: Spacing.two }}>
          <ListRow
            testID="staff-any"
            title="Any specialist"
            subtitle="The first free time with anyone"
            onPress={() => choose('any')}
          />
          {staff.data.map((member) => (
            <ListRow
              key={member.id}
              testID={`staff-${member.id}`}
              title={member.name}
              subtitle={member.bio}
              onPress={() => choose(member.id)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
