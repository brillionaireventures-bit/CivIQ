// Server-side writes to public.api_cache, the cross-user cache the app reads
// before calling an edge function (see src/lib/smartFetch.ts). Keys must match
// the ones the app uses.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

export function serviceClient() {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
}

export async function writeCache(key: string, payload: unknown, ttlMinutes: number): Promise<void> {
  try {
    const now = Date.now();
    await serviceClient().from("api_cache").upsert(
      {
        cache_key: key,
        payload,
        expires_at: new Date(now + ttlMinutes * 60_000).toISOString(),
        updated_at: new Date(now).toISOString(),
      },
      { onConflict: "cache_key" },
    );
  } catch (e) {
    console.error("writeCache failed", key, (e as Error).message);
  }
}

export async function readCache<T>(key: string): Promise<T | null> {
  try {
    const { data } = await serviceClient()
      .from("api_cache")
      .select("payload, expires_at")
      .eq("cache_key", key)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    return (data?.payload as T) ?? null;
  } catch {
    return null;
  }
}

// Same lifetimes as src/lib/ttl.ts, in minutes.
export const TTL = {
  WORLD_LEADERS: 4320,
  COUNTRY_PROFILE: 43200,
  LEGISLATOR_BIO: 10080,
  BILL_SUMMARY: 43200,
  BILL_DETAILS: 1440,
  ARTICLE_CONTEXT: 240,
};
