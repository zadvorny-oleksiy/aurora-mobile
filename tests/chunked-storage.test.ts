import { createChunkedStorage, type KeyValueStore } from '@/auth/chunked-storage';

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItemAsync: async (k) => data.get(k) ?? null,
    setItemAsync: async (k, v) => void data.set(k, v),
    deleteItemAsync: async (k) => void data.delete(k),
  };
}

describe('chunked secure storage', () => {
  it('stores a long session in chunks and reads it back', async () => {
    const store = memoryStore();
    const storage = createChunkedStorage(store);
    const session = 'x'.repeat(4000);
    await storage.setItem('sb-auth', session);
    expect(store.data.get('sb-auth.count')).toBe('3');
    expect(await storage.getItem('sb-auth')).toBe(session);
  });

  it('leaves no old chunks behind when a shorter value is saved', async () => {
    const store = memoryStore();
    const storage = createChunkedStorage(store);
    await storage.setItem('k', 'y'.repeat(4000));
    await storage.setItem('k', 'short');
    expect(await storage.getItem('k')).toBe('short');
    expect([...store.data.keys()].sort()).toEqual(['k.0', 'k.count']);
  });

  it('removes everything and treats a broken write as signed out', async () => {
    const store = memoryStore();
    const storage = createChunkedStorage(store);
    await storage.setItem('k', 'z'.repeat(2000));
    store.data.delete('k.1');
    expect(await storage.getItem('k')).toBeNull();
    await storage.removeItem('k');
    expect(store.data.size).toBe(0);
    expect(await storage.getItem('missing')).toBeNull();
  });
});
