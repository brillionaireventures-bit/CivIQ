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

export async function setDbCache<T>(_key: string, _data: T, _ttlMinutes: number): Promise<void> {
  // No-op from the client. The shared api_cache table is write-restricted to
  // service-role (edge functions) to prevent cache poisoning by anonymous users.
  // Edge function proxies are responsible for backfilling the DB cache.
}
