import { getSecret } from "../_shared/env.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = getSecret("NEWSAPI_KEY");
    if (!key) {
      return new Response(JSON.stringify({ error: "NEWSAPI_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const url = new URL(req.url);
    const clamp = (v: string | null, max: number, dflt: string) => {
      const s = (v ?? dflt).toString().slice(0, max);
      return s;
    };
    const q = clamp(url.searchParams.get("q"), 200, "congress OR legislation OR voting OR government");
    const sources = clamp(url.searchParams.get("sources"), 300, "reuters,associated-press,the-hill,politico,npr");
    const language = clamp(url.searchParams.get("language"), 5, "en");
    const sortBy = clamp(url.searchParams.get("sortBy"), 20, "publishedAt");
    const pageSizeRaw = parseInt(url.searchParams.get("pageSize") ?? "20", 10);
    const pageSize = String(Math.min(Math.max(isNaN(pageSizeRaw) ? 20 : pageSizeRaw, 1), 50));

    const target =
      `https://newsapi.org/v2/everything` +
      `?q=${encodeURIComponent(q)}` +
      `&sources=${encodeURIComponent(sources)}` +
      `&language=${encodeURIComponent(language)}` +
      `&sortBy=${encodeURIComponent(sortBy)}` +
      `&pageSize=${encodeURIComponent(pageSize)}` +
      `&apiKey=${key}`;

    const r = await fetch(target, {
      headers: { "User-Agent": "CivIQ/1.0 (+https://civiqforus.com)" },
    });
    const text = await r.text();
    return new Response(text, {
      status: r.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("news-api error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
