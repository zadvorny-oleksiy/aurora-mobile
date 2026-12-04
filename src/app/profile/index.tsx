import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useAuth, userFullName } from '@/auth/auth-provider';
import { DemoNotice } from '@/components/demo-notice';
import { FormField } from '@/components/form-field';
import { NotificationsSetting } from '@/components/notifications-setting';
import { LoadingState } from '@/components/state-views';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getEnv } from '@/lib/env';

/** Signed out: sign-in form. Signed in: the account and sign-out. */
export default function ProfileScreen() {
  const { session, isLoading } = useAuth();
  return (
    <ScrollView
      testID="profile-screen"
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{ padding: Spacing.three, gap: Spacing.four }}>
      {isLoading ? <LoadingState /> : session ? <Account /> : <SignInForm />}
      <View style={{ gap: Spacing.three }}>
        <Button
          variant="secondary"
          title="Open the website"
          onPress={() => WebBrowser.openBrowserAsync(getEnv().apiUrl)}
        />
        <DemoNotice />
      </View>
    </ScrollView>
  );
}

function Account() {
  const { session, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const name = userFullName(session);
  return (
    <View style={{ gap: Spacing.three }}>
      <ThemedView
        type="backgroundElement"
        style={{ borderRadius: 16, borderCurve: 'continuous', padding: Spacing.three, gap: 2 }}>
        {name ? (
          <ThemedText type="smallBold" style={{ fontSize: 17 }}>
            {name}
          </ThemedText>
        ) : null}
        <ThemedText themeColor="textSecondary" selectable testID="account-email">
          {session?.user.email}
        </ThemedText>
      </ThemedView>
      <NotificationsSetting />
      <Button
        testID="sign-out"
        variant="secondary"
        title="Sign out"
        loading={busy}
        onPress={async () => {
          setBusy(true);
          await signOut().finally(() => setBusy(false));
        }}
      />
    </View>
  );
}

function SignInForm() {
  const { signIn } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: Spacing.three }}>
      <ThemedText themeColor="textSecondary">
        Sign in to see your bookings, move or cancel them, and get reminders. The same account works
        on the website.
      </ThemedText>
      <FormField
        testID="sign-in-email"
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoComplete="email"
        textContentType="username"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <FormField
        testID="sign-in-password"
        label="Password"
        value={password}
        onChangeText={setPassword}
        autoComplete="current-password"
        textContentType="password"
        secureTextEntry
        onSubmitEditing={submit}
      />
      {error ? (
        <ThemedText selectable style={{ color: theme.danger }} accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : null}
      <Button testID="sign-in" title="Sign in" loading={busy} onPress={submit} />
      <Button
        testID="go-sign-up"
        variant="secondary"
        title="Create an account"
        onPress={() => router.push('/profile/sign-up')}
      />
    </View>
  );
}
