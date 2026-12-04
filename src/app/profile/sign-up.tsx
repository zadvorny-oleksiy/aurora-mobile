import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';

import { useAuth } from '@/auth/auth-provider';
import { EmptyState } from '@/components/state-views';
import { FormField } from '@/components/form-field';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** New account. Supabase Auth checks the rules; the email must be confirmed before signing in. */
export default function SignUpScreen() {
  const { signUp } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async () => {
    if (busy) return;
    if (!fullName.trim() || !email.trim()) {
      setError('Enter your name and email.');
      return;
    }
    if (password.length < 8) {
      setError('The password needs at least 8 characters.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { needsConfirmation } = await signUp(fullName, email, password);
      if (needsConfirmation) setSentTo(email.trim());
      else router.back();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (sentTo) {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <EmptyState
          title="Check your inbox"
          message={`We sent a confirmation link to ${sentTo}. Open it, then sign in here.`}
          action={{ title: 'Back to sign in', onPress: () => router.back() }}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      testID="sign-up-screen"
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{ padding: Spacing.three, gap: Spacing.three }}>
      <FormField
        testID="sign-up-name"
        label="Full name"
        value={fullName}
        onChangeText={setFullName}
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
      />
      <FormField
        testID="sign-up-email"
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
        testID="sign-up-password"
        label="Password"
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        secureTextEntry
      />
      <ThemedText type="small" themeColor="textSecondary">
        At least 8 characters.
      </ThemedText>
      {error ? (
        <ThemedText selectable style={{ color: theme.danger }} accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : null}
      <Button testID="sign-up" title="Create account" loading={busy} onPress={submit} />
    </ScrollView>
  );
}
