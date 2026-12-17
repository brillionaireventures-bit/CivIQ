import { getSecret } from "../_shared/env.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const CACHE_KEY = "news-ticker:v1";
const TTL_MIN = 30;

interface TickerItem {
  id: string;
  source: string;
  sourceIcon: string;
  title: string;
  url: string;
  publishedAt: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  try {
    // Cache check
    const { data: cached } = await supabase
      .from("api_cache")
      .select("payload, expires_at")
      .eq("cache_key", CACHE_KEY)
      .maybeSingle();
    if (cached && new Date(cached.expires_at) > new Date()) {
      return json({ items: cached.payload, cached: true });
    }

    const key = getSecret("NEWSAPI_KEY");
    let items: TickerItem[] = [];

    if (key) {
      const url =
        `https://newsapi.org/v2/everything` +
        `?q=${encodeURIComponent("congress OR legislation OR senate OR house OR president")}` +
        `&sources=reuters,associated-press,the-hill,politico,npr,axios,bbc-news` +
        `&language=en&sortBy=publishedAt&pageSize=15&apiKey=${key}`;
      const r = await fetch(url, { headers: { "User-Agent": "CivIQ/1.0" } });
      if (r.ok) {
        const j = await r.json();
        items = (j.articles ?? []).slice(0, 15).map((a: Record<string, unknown>, i: number) => ({
          id: `t-${i}`,
          source: (a.source as { name?: string })?.name ?? "News",
          sourceIcon: "📰",
          title: String(a.title ?? ""),
          url: String(a.url ?? "#"),
          publishedAt: String(a.publishedAt ?? new Date().toISOString()),
        }));
      }
    }

    // Fallback to DB news_articles
    if (items.length === 0) {
      const { data: rows } = await supabase
        .from("news_articles")
        .select("id, title, url, source, published_at")
        .order("published_at", { ascending: false })
        .limit(15);
      items = (rows ?? []).map((r) => ({
        id: r.id,
        source: r.source ?? "News",
        sourceIcon: "📰",
        title: r.title ?? "",
        url: r.url ?? "#",
        publishedAt: r.published_at ?? new Date().toISOString(),
      }));
    }

    const expiresAt = new Date(Date.now() + TTL_MIN * 60_000).toISOString();
    await supabase.from("api_cache").upsert({
      cache_key: CACHE_KEY,
      payload: items,
      expires_at: expiresAt,
      updated_at: new Date().toISOString(),
    });

    return json({ items, cached: false });
  } catch (e) {
    console.error("news-ticker error:", e);
    return json({ items: [], error: (e as Error).message }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
