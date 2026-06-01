// localStorage-backed cache, civiq:-prefixed. All operations are best-effort.
const PREFIX = "civiq:";

export function getPersistedCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const { data, expiresAt } = JSON.parse(raw) as { data: T; expiresAt: number };
    if (expiresAt < Date.now()) {
      localStorage.removeItem(PREFIX + key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function setPersistedCache<T>(key: string, data: T, ttlMinutes: number): void {
  try {
    localStorage.setItem(
      PREFIX + key,
      JSON.stringify({ data, expiresAt: Date.now() + ttlMinutes * 60_000 }),
    );
  } catch {
    // quota / SSR / disabled storage — ignore
  }
}
