// Public config for tests: the API itself is always faked (see mockApi in test-utils.tsx).
process.env.EXPO_PUBLIC_API_URL = 'https://api.test';
process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://supabase.test';
process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test';

// Screen tests never touch real Supabase Auth or the keychain.
jest.mock('@/auth/supabase', () => require('./fake-supabase'));
