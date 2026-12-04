/**
 * A stand-in for the Supabase auth client (src/auth/supabase.ts), so screen tests can sign in and
 * out without a network or the device keychain. Registered in tests/setup-env.ts.
 */
type Listener = (event: string, session: FakeSession | null) => void;
export type FakeSession = {
  access_token: string;
  user: { id: string; email: string; user_metadata: Record<string, unknown> };
};

type AuthError = { code: string; message: string };

let current: FakeSession | null = null;
let nextError: AuthError | null = null;
const listeners = new Set<Listener>();

export const fakeAuth = {
  setSession(session: FakeSession | null) {
    current = session;
    listeners.forEach((l) => l(session ? 'SIGNED_IN' : 'SIGNED_OUT', session));
  },
  session: () => current,
  /** The next sign-in or sign-up fails with this Supabase error. */
  failNext(code: string, message = code) {
    nextError = { code, message };
  },
  reset() {
    nextError = null;
    this.setSession(null);
  },
};

function takeError() {
  const error = nextError;
  nextError = null;
  return error;
}

export const supabase = {
  auth: {
    getSession: async () => ({ data: { session: current } }),
    onAuthStateChange: (listener: Listener) => {
      listeners.add(listener);
      return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
    },
    signInWithPassword: async ({ email }: { email: string; password: string }) => {
      const error = takeError();
      if (error) return { error };
      fakeAuth.setSession({
        access_token: 'test-token',
        user: { id: 'user-1', email, user_metadata: { full_name: 'Ann Smith' } },
      });
      return { error: null };
    },
    signUp: jest.fn(async () => {
      const error = takeError();
      return error ? { data: { session: null }, error } : { data: { session: null }, error: null };
    }),
    signOut: async () => {
      fakeAuth.setSession(null);
      return { error: null };
    },
  },
};

export async function getAccessToken() {
  return current?.access_token ?? null;
}

export function signedInAs(id = 'user-1', email = 'ann@example.com'): FakeSession {
  return {
    access_token: 'test-token',
    user: { id, email, user_metadata: { full_name: 'Ann Smith' } },
  };
}
