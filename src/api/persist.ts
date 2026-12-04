import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { Query } from '@tanstack/react-query';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';
import Storage from 'expo-sqlite/kv-store';

/** Saved answers older than this are not shown. */
export const CACHE_MAX_AGE = 24 * 60 * 60_000;

/**
 * What survives a restart, so the app opens with something useful offline: the salon, services,
 * specialists and the signed-in user's bookings. Free times are never saved: they go stale in
 * minutes. Signing out removes the user's queries, and that removal is saved too.
 */
export function shouldPersistQuery(query: Pick<Query, 'queryKey' | 'state'>) {
  if (query.state.status !== 'success') return false;
  const [root, , kind] = query.queryKey;
  return (
    root === 'salon' ||
    root === 'services' ||
    root === 'staff' ||
    (root === 'me' && kind === 'bookings')
  );
}

export function createPersistOptions(
  buster: string,
): Omit<PersistQueryClientOptions, 'queryClient'> {
  return {
    persister: createAsyncStoragePersister({ storage: Storage, key: 'aurora-query-cache' }),
    maxAge: CACHE_MAX_AGE,
    // Different app version or language: the saved cache is dropped (see the root layout).
    buster,
    dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
  };
}
