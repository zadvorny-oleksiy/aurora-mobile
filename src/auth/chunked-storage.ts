/** The subset of expo-secure-store this adapter needs (injected, so it can be tested). */
export type KeyValueStore = {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
};

/** SecureStore values should stay under ~2 KB; a Supabase session can be larger. */
const CHUNK_SIZE = 1800;

/**
 * Storage for the Supabase session on top of the device's secure keychain/keystore. A long value
 * is split into numbered chunks: `<key>.count` holds how many, `<key>.0`, `<key>.1`… the parts.
 */
export function createChunkedStorage(store: KeyValueStore) {
  async function removeItem(key: string) {
    const count = Number(await store.getItemAsync(`${key}.count`)) || 0;
    await Promise.all(
      Array.from({ length: count }, (_, i) => store.deleteItemAsync(`${key}.${i}`)),
    );
    await store.deleteItemAsync(`${key}.count`);
  }

  return {
    async getItem(key: string): Promise<string | null> {
      const count = Number(await store.getItemAsync(`${key}.count`));
      if (!count) return null;
      const parts = await Promise.all(
        Array.from({ length: count }, (_, i) => store.getItemAsync(`${key}.${i}`)),
      );
      // A missing part means a write was interrupted: treat it as signed out.
      return parts.some((part) => part === null) ? null : parts.join('');
    },

    async setItem(key: string, value: string): Promise<void> {
      await removeItem(key);
      const chunks = value.match(new RegExp(`[\\s\\S]{1,${CHUNK_SIZE}}`, 'g')) ?? [''];
      await Promise.all(chunks.map((chunk, i) => store.setItemAsync(`${key}.${i}`, chunk)));
      await store.setItemAsync(`${key}.count`, String(chunks.length));
    },

    removeItem,
  };
}
