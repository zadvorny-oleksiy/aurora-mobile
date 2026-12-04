import { parseEnv } from '@/lib/env';

const valid = {
  EXPO_PUBLIC_API_URL: 'https://example.com/',
  EXPO_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co',
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_123',
};

describe('parseEnv', () => {
  it('returns the config and strips a trailing slash from the API URL', () => {
    expect(parseEnv(valid)).toEqual({
      apiUrl: 'https://example.com',
      supabaseUrl: 'https://abc.supabase.co',
      supabasePublishableKey: 'sb_publishable_123',
    });
  });

  it('names every missing variable', () => {
    expect(() => parseEnv({ EXPO_PUBLIC_API_URL: 'not a url' })).toThrow(
      /EXPO_PUBLIC_API_URL, EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY/,
    );
  });
});
