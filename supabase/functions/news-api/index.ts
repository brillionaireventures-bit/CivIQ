import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = Deno.env.get("NEWSAPI_KEY");
    if (!key) {
      return new Response(JSON.stringify({ error: "NEWSAPI_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "congress OR legislation OR voting OR government";
    const sources = url.searchParams.get("sources") ?? "reuters,associated-press,the-hill,politico,npr";
    const language = url.searchParams.get("language") ?? "en";
    const sortBy = url.searchParams.get("sortBy") ?? "publishedAt";
    const pageSize = url.searchParams.get("pageSize") ?? "20";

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
