import { corsHeaders, json } from "../_shared/cors.ts";

// Proxies the unitedstates/congress-legislators public dataset.
// Free, no API key, but fetching directly from the client bypasses the
// multi-layer cache and exposes a raw GitHub Pages dependency.
// This function is the single authoritative fetch point; caching is
// handled on the client via smartFetch + TTL.WORLD_LEADERS.

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const r = await fetch(
      "https://unitedstates.github.io/congress-legislators/legislators-current.json",
      { headers: { "User-Agent": "CivIQ/1.0" } },
    );
    if (!r.ok) return json({ error: `upstream ${r.status}` }, 502);
    const data = await r.json();
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (e) {
    console.error("legislators-current", e);
    return json({ error: (e as Error).message }, 500);
  }
});
