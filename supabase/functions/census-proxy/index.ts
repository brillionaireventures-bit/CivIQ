import { getSecret } from "../_shared/env.ts";
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders, json } from "../_shared/cors.ts";

const Body = z.object({ zip: z.string().min(3).max(10) });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = getSecret("CENSUS_KEY");
    if (!key) return json({ error: "CENSUS_KEY not configured" }, 500);
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { zip } = parsed.data;

    // ACS5 supports lookup by ZCTA (zip code tabulation area).
    // B01003_001E = total population, B19013_001E = median household income, B01002_001E = median age
    const url = `https://api.census.gov/data/2022/acs/acs5?get=B01003_001E,B19013_001E,B01002_001E&for=zip%20code%20tabulation%20area:${encodeURIComponent(zip)}&key=${key}`;
    const r = await fetch(url);
    if (!r.ok) return json({ error: `census ${r.status}` }, 200);
    const data = await r.json();
    // data = [header, row]
    const row = Array.isArray(data) && data[1];
    if (!row) return json({ population: null, median_income: null, median_age: null });

    // Best-effort cache write (mirrors what smartFetch would do)
    try {
      const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      await sb.from("api_cache").upsert(
        {
          cache_key: `census:zip:${zip}`,
          payload: { population: Number(row[0]), median_income: Number(row[1]), median_age: Number(row[2]) },
          expires_at: new Date(Date.now() + 129600 * 60_000).toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "cache_key" },
      );
    } catch { /* ignore */ }

    return json({
      population: Number(row[0]),
      median_income: Number(row[1]),
      median_age: Number(row[2]),
    });
  } catch (e) {
    console.error("census-proxy", e);
    return json({ error: (e as Error).message }, 500);
  }
});
