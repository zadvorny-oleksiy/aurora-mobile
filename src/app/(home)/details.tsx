import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { ApiError } from '@/api/client';
import { useCreateBooking, useSalon, useServices, useStaff } from '@/api/queries';
import { useAuth, userFullName } from '@/auth/auth-provider';
import { BookingSummary } from '@/components/booking-summary';
import { FormField } from '@/components/form-field';
import { ErrorState } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice } from '@/lib/format';
import { appLocale } from '@/lib/locale';

/**
 * Step 4 of booking: contact details and confirm. The server validates everything and rechecks
 * that the time is still free; its field errors are shown next to the fields, and the form keeps
 * what was typed.
 */
export default function DetailsScreen() {
  const { serviceId, staffId, startsAt } = useLocalSearchParams<{
    serviceId: string;
    staffId: string;
    startsAt: string;
  }>();
  const router = useRouter();
  const theme = useTheme();
  const salon = useSalon().data;
  const service = useServices().data?.find((s) => s.id === serviceId);
  const staff = useStaff(serviceId).data;
  const staffName =
    staffId === 'any' ? 'Any specialist' : (staff?.find((m) => m.id === staffId)?.name ?? '…');
  const booking = useCreateBooking();
  const { session } = useAuth();

  // Signed in: start from the account's name and email (both can still be changed).
  const [name, setName] = useState(() => userFullName(session));
  const [email, setEmail] = useState(() => session?.user.email ?? '');
  const [phone, setPhone] = useState('');

  const error = booking.error instanceof ApiError ? booking.error : null;
  const fields = error?.fields ?? {};
  const slotTaken = error?.code === 'slot_unavailable';

  const submit = () => {
    if (booking.isPending) return;
    booking.mutate(
      {
        serviceId,
        staffId,
        startsAt,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
      },
      {
        onSuccess: (created) =>
          router.replace({
            pathname: '/confirmed/[bookingId]',
            params: { bookingId: created.id },
          }),
      },
    );
  };

  return (
    <ScrollView
      testID="details-screen"
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{ padding: Spacing.three, gap: Spacing.four }}>
      {salon && service && (
        <BookingSummary
          serviceName={service.name}
          staffName={staffName}
          startsAt={startsAt}
          price={formatPrice(service.priceCents, salon.currency, appLocale)}
          timeZone={salon.timeZone}
          locale={appLocale}
        />
      )}

      <View style={{ gap: Spacing.three }}>
        <FormField
          testID="field-name"
          label="Full name"
          value={name}
          onChangeText={setName}
          autoComplete="name"
          textContentType="name"
          autoCapitalize="words"
          returnKeyType="next"
          errors={fields.customerName}
        />
        <FormField
          testID="field-email"
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoComplete="email"
          textContentType="emailAddress"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          errors={fields.customerEmail}
        />
        <FormField
          testID="field-phone"
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          autoComplete="tel"
          textContentType="telephoneNumber"
          keyboardType="phone-pad"
          errors={fields.customerPhone}
        />
        <ThemedText type="small" themeColor="textSecondary">
          {session
            ? 'The booking will appear in My bookings. The confirmation is also sent to this email.'
            : 'The confirmation and a link to change or cancel the booking are sent to this email. Sign in to also see your bookings in the app.'}
        </ThemedText>
      </View>

      {slotTaken ? (
        <ErrorState title="This time was just taken" message={error.message} onRetry={undefined} />
      ) : error && !error.fields ? (
        <ThemedText selectable style={{ color: theme.danger }} accessibilityLiveRegion="polite">
          {error.message}
        </ThemedText>
      ) : null}

      {slotTaken ? (
        <Button title="Choose another time" onPress={() => router.back()} testID="choose-another" />
      ) : (
        <Button
          testID="confirm-booking"
          title="Confirm booking"
          onPress={submit}
          loading={booking.isPending}
        />
      )}
    </ScrollView>
  );
}
