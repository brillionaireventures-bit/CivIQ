import { getSecret } from "../_shared/env.ts";
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";

const Body = z.object({ address: z.string().min(3).max(200) });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = getSecret("GOOGLE_CIVIC_KEY");
    if (!key) return json({ error: "GOOGLE_CIVIC_KEY not configured" }, 500);
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { address } = parsed.data;

    const url = `https://www.googleapis.com/civicinfo/v2/voterinfo?address=${encodeURIComponent(address)}&key=${key}`;
    const r = await fetch(url);
    if (!r.ok) {
      // 400 from civic is common when no upcoming election; return empty shape
      return json({ polling_locations: [], contests: [], election: null });
    }
    const data = await r.json();
    return json({
      polling_locations: data.pollingLocations ?? [],
      election: data.election ?? null,
      contests: (data.contests ?? []).slice(0, 10),
    });
  } catch (e) {
    console.error("voter-info", e);
    return json({ polling_locations: [], contests: [], election: null });
  }
});
