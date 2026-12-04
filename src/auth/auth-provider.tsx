import type { Session } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { supabase } from '@/auth/supabase';
import { getEnv } from '@/lib/env';
import { registerIfAllowed, unregisterPush } from '@/notifications/push';

export type SignUpResult = { needsConfirmation: boolean };

type AuthContextValue = {
  /** null = signed out. */
  session: Session | null;
  /** True until the saved session has been read from secure storage. */
  isLoading: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(fullName: string, email: string, password: string): Promise<SignUpResult>;
  signOut(): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Friendly messages for Supabase Auth error codes. */
export function authErrorMessage(error: { code?: string; message: string }): string {
  switch (error.code) {
    case 'invalid_credentials':
      return 'Wrong email or password.';
    case 'email_not_confirmed':
      return 'Please confirm your email first: open the link we sent you.';
    case 'weak_password':
      return 'Choose a stronger password (at least 8 characters).';
    case 'user_already_exists':
    case 'email_exists':
      return 'An account with this email already exists. Sign in instead.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Too many attempts. Please try again later.';
    default:
      return error.message.includes('Network')
        ? 'No connection. Check your internet and try again.'
        : 'Something went wrong. Please try again.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
      if (data.session) void registerIfAllowed();
    });
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === 'SIGNED_IN') void registerIfAllowed();
      // Never show one account's bookings to another.
      if (!next) queryClient.removeQueries({ queryKey: ['me'] });
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const value: AuthContextValue = {
    session,
    isLoading,
    async signIn(email, password) {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error) throw new Error(authErrorMessage(error));
    },
    async signUp(fullName, email, password) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          // The database trigger copies this into profiles.full_name, as on the website.
          data: { full_name: fullName.trim() },
          // The confirmation link opens the website, which confirms the address.
          emailRedirectTo: `${getEnv().apiUrl}/auth/confirm?next=/en/account`,
        },
      });
      if (error) throw new Error(authErrorMessage(error));
      return { needsConfirmation: data.session === null };
    },
    async signOut() {
      // While the session is still valid: this phone stops getting the account's notifications.
      await unregisterPush();
      await supabase.auth.signOut();
      queryClient.removeQueries({ queryKey: ['me'] });
    },
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const value = use(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}

/** Display name from the account, if the user gave one at sign-up. */
export function userFullName(session: Session | null): string {
  const name = session?.user.user_metadata?.full_name;
  return typeof name === 'string' ? name : '';
}
