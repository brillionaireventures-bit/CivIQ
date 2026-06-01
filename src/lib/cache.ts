// In-memory cache shared across the SPA session.
type Entry = { data: unknown; expiresAt: number };
const store = new Map<string, Entry>();

export function getCached<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    store.delete(key);
    return null;
  }
  return entry.data as T;
}

export function setCached<T>(key: string, data: T, ttlMinutes: number): void {
  store.set(key, { data, expiresAt: Date.now() + ttlMinutes * 60_000 });
}
