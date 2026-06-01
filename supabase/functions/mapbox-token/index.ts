import { corsHeaders, json } from "../_shared/cors.ts";

Deno.serve((req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const token = Deno.env.get("MAPBOX_TOKEN");
  if (!token) return json({ error: "MAPBOX_TOKEN not configured" }, 500);
  return json({ token });
});
