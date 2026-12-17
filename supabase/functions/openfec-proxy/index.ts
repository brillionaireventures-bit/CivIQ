import { getSecret } from "../_shared/env.ts";
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";

const Body = z.object({
  name: z.string().min(1).max(200),
  state: z.string().max(3).optional().default(""),
  office: z.string().max(3).optional().default(""),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = getSecret("OPENFEC_KEY");
    if (!key) return json({ error: "OPENFEC_KEY not configured" }, 500);
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { name, state, office } = parsed.data;

    const searchUrl = new URL("https://api.open.fec.gov/v1/candidates/search/");
    searchUrl.searchParams.set("api_key", key);
    searchUrl.searchParams.set("q", name);
    if (state) searchUrl.searchParams.set("state", state);
    if (office) searchUrl.searchParams.set("office", office);
    searchUrl.searchParams.set("per_page", "1");

    const sr = await fetch(searchUrl.toString());
    if (!sr.ok) return json({ total_raised: 0, top_industries: [] }, 200);
    const sd = await sr.json();
    const candidate = sd.results?.[0];
    if (!candidate?.candidate_id) return json({ total_raised: 0, top_industries: [] });

    const totalsUrl = `https://api.open.fec.gov/v1/candidates/${candidate.candidate_id}/totals/?api_key=${key}&per_page=1`;
    const tr = await fetch(totalsUrl);
    let total_raised = 0;
    if (tr.ok) {
      const td = await tr.json();
      total_raised = Number(td.results?.[0]?.receipts ?? 0);
    }

    // FEC doesn't expose industries directly without committee lookup; return empty
    // and let the UI render "—" gracefully when missing.
    return json({ total_raised, top_industries: [] });
  } catch (e) {
    console.error("openfec-proxy", e);
    return json({ total_raised: 0, top_industries: [], error: (e as Error).message }, 200);
  }
});
