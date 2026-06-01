// Cross-user cache backed by the public.api_cache table.
import { supabase } from "@/integrations/supabase/client";

export async function getDbCache<T>(key: string): Promise<T | null> {
  try {
    const { data, error } = await supabase
      .from("api_cache")
      .select("payload, expires_at")
      .eq("cache_key", key)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (error || !data) return null;
    return data.payload as T;
  } catch {
    return null;
  }
}

export async function setDbCache<T>(key: string, data: T, ttlMinutes: number): Promise<void> {
  try {
    const expiresAt = new Date(Date.now() + ttlMinutes * 60_000).toISOString();
    await supabase
      .from("api_cache")
      .upsert(
        { cache_key: key, payload: data as never, expires_at: expiresAt, updated_at: new Date().toISOString() },
        { onConflict: "cache_key" },
      );
  } catch {
    // best-effort
  }
}
