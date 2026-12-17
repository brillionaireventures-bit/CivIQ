import { getSecret } from "../_shared/env.ts";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

// ACS5 2023 demographics for state or congressional district
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = getSecret("CENSUS_KEY");
    if (!key) {
      return new Response(JSON.stringify({ error: "CENSUS_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const url = new URL(req.url);
    const stateCode = url.searchParams.get("state"); // FIPS, e.g. "06"
    const district = url.searchParams.get("district"); // optional, e.g. "12"
    if (!stateCode) {
      return new Response(JSON.stringify({ error: "state required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const get = "NAME,B19013_001E,B17001_002E,B01003_001E";
    const base = "https://api.census.gov/data/2023/acs/acs5";
    const target = district
      ? `${base}?get=${get}&for=congressional+district:${encodeURIComponent(district)}&in=state:${encodeURIComponent(stateCode)}&key=${key}`
      : `${base}?get=${get}&for=state:${encodeURIComponent(stateCode)}&key=${key}`;
    const r = await fetch(target);
    const text = await r.text();
    return new Response(text, {
      status: r.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("census-api error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
