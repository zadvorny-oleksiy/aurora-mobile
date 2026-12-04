import { QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/api/client';
import { CACHE_MAX_AGE } from '@/api/persist';

/** Retry only what can succeed on a second try: lost connection and server errors, not 4xx. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 2) return false;
  if (error instanceof ApiError) return error.status === 0 || error.status >= 500;
  return true;
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      // Kept in memory as long as it may be saved on the phone (see persist.ts).
      queries: { staleTime: 60_000, gcTime: CACHE_MAX_AGE, retry: shouldRetry },
      // A booking, cancel or move fails at once when offline, instead of waiting silently: the
      // person sees "No connection" and can try again.
      mutations: { retry: false, networkMode: 'always' },
    },
  });
}
