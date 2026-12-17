import { getSecret } from "../_shared/env.ts";
import { corsHeaders, json } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const googleKey = getSecret("GOOGLE_CIVIC_KEY");
    if (!googleKey) {
      return json({ error: "GOOGLE_CIVIC_KEY not configured" }, 500);
    }
    return json({
      status: "in_development",
      message: "Ballot measures feature is coming soon.",
      measures: [],
    });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});
