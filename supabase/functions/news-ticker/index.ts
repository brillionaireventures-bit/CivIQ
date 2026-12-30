import { corsHeaders, json } from "../_shared/cors.ts";
import { latestHeadlines } from "../_shared/headlines.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    return json({ items: await latestHeadlines(15) });
  } catch (e) {
    console.error("news-ticker error:", e);
    return json({ items: [], error: (e as Error).message }, 500);
  }
});
