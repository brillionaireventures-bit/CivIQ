import { getSecret } from "../_shared/env.ts";
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";

const Body = z.object({
  country: z.string().min(2).max(3),
  topics: z.array(z.string()).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = getSecret("NEWSDATA_KEY");
    if (!key) return json({ error: "NEWSDATA_KEY not configured" }, 500);
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { country, topics } = parsed.data;

    const q = (topics ?? []).slice(0, 2).join(" OR ");
    const params = new URLSearchParams({
      apikey: key,
      country: country.toLowerCase(),
      language: "en",
      size: "6",
    });
    if (q) params.set("q", q);

    const r = await fetch(`https://newsdata.io/api/1/news?${params.toString()}`);
    if (!r.ok) return json({ articles: [], error: `newsdata ${r.status}` }, 200);
    const data = await r.json();
    const articles = (data.results ?? []).slice(0, 6).map((a: Record<string, unknown>, i: number) => ({
      id: `${country}-news-${i}`,
      title: a.title ?? "",
      summary: a.description ?? "",
      source: (a.source_id as string) ?? "Unknown",
      url: (a.link as string) ?? "#",
      publishedAt: (a.pubDate as string) ?? new Date().toISOString(),
      tags: topics ?? [],
      countryCode: country.toUpperCase(),
      sentiment: "neutral",
    }));
    return json({ articles });
  } catch (e) {
    console.error("newsdata-api", e);
    return json({ articles: [], error: (e as Error).message }, 200);
  }
});
