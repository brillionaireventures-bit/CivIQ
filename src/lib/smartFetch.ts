// Tiered cache: memory → localStorage → Supabase → network.
import { getCached, setCached } from "./cache";
import { getPersistedCache, setPersistedCache } from "./persistentCache";
import { getDbCache, setDbCache } from "./supabaseCache";
import { deduplicate } from "./deduplicatedFetch";

export async function smartFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMinutes: number,
): Promise<T> {
  const mem = getCached<T>(key);
  if (mem !== null) {
    console.log(`[cache] hit (memory) key=${key}`);
    return mem;
  }

  const local = getPersistedCache<T>(key);
  if (local !== null) {
    console.log(`[cache] hit (local) key=${key}`);
    setCached(key, local, ttlMinutes);
    return local;
  }

  const db = await getDbCache<T>(key);
  if (db !== null) {
    console.log(`[cache] hit (db) key=${key}`);
    setCached(key, db, ttlMinutes);
    setPersistedCache(key, db, ttlMinutes);
    return db;
  }

  const fresh = await deduplicate(key, fetcher);
  setCached(key, fresh, ttlMinutes);
  setPersistedCache(key, fresh, ttlMinutes);
  void setDbCache(key, fresh, ttlMinutes);
  return fresh;
}
