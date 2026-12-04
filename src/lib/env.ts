import { z } from 'zod';

const envSchema = z.object({
  EXPO_PUBLIC_API_URL: z.url(),
  EXPO_PUBLIC_SUPABASE_URL: z.url(),
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export type AppEnv = {
  apiUrl: string;
  supabaseUrl: string;
  supabasePublishableKey: string;
};

/** Validates the public config. Throws a readable error that names every missing variable. */
export function parseEnv(source: Record<string, string | undefined>): AppEnv {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Invalid app config. Check .env.local: ${names}`);
  }
  const env = result.data;
  return {
    apiUrl: env.EXPO_PUBLIC_API_URL.replace(/\/+$/, ''),
    supabaseUrl: env.EXPO_PUBLIC_SUPABASE_URL,
    supabasePublishableKey: env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

let cached: AppEnv | undefined;

/**
 * The app's public config. Expo inlines EXPO_PUBLIC_* only when each variable is read by its
 * full name, so they are listed one by one here.
 */
export function getEnv(): AppEnv {
  cached ??= parseEnv({
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  return cached;
}
