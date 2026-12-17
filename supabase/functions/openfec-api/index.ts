import { getSecret } from "../_shared/env.ts";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

// OpenFEC proxy: candidate totals + candidate search by name/state
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = getSecret("OPENFEC_KEY");
    if (!key) {
      return new Response(JSON.stringify({ error: "OPENFEC_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const url = new URL(req.url);
    const endpoint = url.searchParams.get("endpoint") ?? "totals";
    const candidateId = url.searchParams.get("candidateId");
    const name = url.searchParams.get("name");
    const state = url.searchParams.get("state");
    const office = url.searchParams.get("office"); // H or S

    let target: string;
    const base = "https://api.open.fec.gov/v1";
    if (endpoint === "totals") {
      if (!candidateId) {
        return new Response(JSON.stringify({ error: "candidateId required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      target = `${base}/candidate/${encodeURIComponent(candidateId)}/totals/?api_key=${key}&sort=-cycle&per_page=1`;
    } else if (endpoint === "search") {
      if (!name) {
        return new Response(JSON.stringify({ error: "name required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const p = new URLSearchParams({ api_key: key, q: name, per_page: "5", sort: "-election_years" });
      if (state) p.set("state", state);
      if (office) p.set("office", office);
      target = `${base}/candidates/search/?${p.toString()}`;
    } else {
      return new Response(JSON.stringify({ error: `Unsupported endpoint: ${endpoint}` }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const r = await fetch(target);
    const text = await r.text();
    return new Response(text, {
      status: r.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("openfec-api error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
