import { getSecret } from "../_shared/env.ts";
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";

const Body = z.object({ zip: z.string().min(3).max(10) });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = getSecret("GEOCODIO_KEY");
    if (!key) return json({ error: "GEOCODIO_KEY not configured" }, 500);
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);

    const url = `https://api.geocod.io/v1.7/geocode?q=${encodeURIComponent(parsed.data.zip)}&fields=cd&api_key=${key}`;
    const r = await fetch(url);
    if (!r.ok) return json({ error: `geocodio ${r.status}` }, 502);
    const data = await r.json();
    const first = data.results?.[0];
    if (!first) return json({ error: "not found" }, 404);
    const loc = first.location ?? {};
    const comp = first.address_components ?? {};
    const cd = first.fields?.congressional_districts?.[0];
    return json({
      lat: loc.lat,
      lng: loc.lng,
      state: comp.state ?? "",
      congressional_district: cd?.district_number ? String(cd.district_number) : undefined,
    });
  } catch (e) {
    console.error("geocodio-proxy", e);
    return json({ error: (e as Error).message }, 500);
  }
});
