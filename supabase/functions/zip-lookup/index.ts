import { corsHeaders, json } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const url = new URL(req.url);
    const zip = (url.searchParams.get("zip") ?? "").trim();

    if (!/^\d{5}$/.test(zip)) {
      return json({ error: "zip must be a 5-digit US ZIP code" }, 400);
    }

    const r = await fetch(`https://api.zippopotam.us/us/${zip}`, {
      headers: { "User-Agent": "CivIQ/1.0" },
    });

    if (r.status === 404) return json({ error: "ZIP not found" }, 404);
    if (!r.ok) return json({ error: `upstream ${r.status}` }, 502);

    const data = await r.json();
    const place = data?.places?.[0];
    if (!place) return json({ error: "no place data for ZIP" }, 404);

    return json({
      city: place["place name"] ?? "",
      state: place["state abbreviation"] ?? "",
      lat: place["latitude"] ? Number(place["latitude"]) : undefined,
      lng: place["longitude"] ? Number(place["longitude"]) : undefined,
    });
  } catch (e) {
    console.error("zip-lookup", e);
    return json({ error: (e as Error).message }, 500);
  }
});
