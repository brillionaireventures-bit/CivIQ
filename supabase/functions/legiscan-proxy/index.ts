import { getSecret } from "../_shared/env.ts";
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";

const Body = z.object({
  state: z.string().min(2).max(3),
  query: z.string().min(1).max(200),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = getSecret("LEGISCAN_KEY");
    if (!key) return json({ error: "LEGISCAN_KEY not configured" }, 500);
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { state, query } = parsed.data;

    const url = `https://api.legiscan.com/?key=${key}&op=getSearch&state=${encodeURIComponent(state)}&query=${encodeURIComponent(query)}`;
    const r = await fetch(url);
    if (!r.ok) return json({ bills: [], error: `legiscan ${r.status}` }, 200);
    const data = await r.json();
    const results = data.searchresult ?? {};
    const bills = Object.keys(results)
      .filter((k) => k !== "summary")
      .slice(0, 25)
      .map((k) => {
        const b = results[k];
        return {
          bill_id: b.bill_id,
          title: b.title,
          status: b.bill_status_desc ?? b.bill_status ?? "",
          last_action: b.last_action ?? "",
          sponsors: [],
        };
      });
    return json({ bills });
  } catch (e) {
    console.error("legiscan-proxy", e);
    return json({ bills: [], error: (e as Error).message }, 200);
  }
});
