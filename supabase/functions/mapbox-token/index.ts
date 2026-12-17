import { corsHeaders, json } from "../_shared/cors.ts";
import { getSecret } from "../_shared/env.ts";

Deno.serve((req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  // Client-side Mapbox GL requires a public token (pk.*), never a secret token (sk.*).
  // Use MAPBOX_PUBLIC_TOKEN for the frontend; keep MAPBOX_TOKEN for server-side functions.
  const token = Deno.env.get("MAPBOX_PUBLIC_TOKEN") || getSecret("MAPBOX_TOKEN");
  if (!token) return json({ error: "MAPBOX_PUBLIC_TOKEN not configured" }, 500);
  if (!token.startsWith("pk.")) {
    return json({ error: "MAPBOX_PUBLIC_TOKEN must be a public token (pk.*), not a secret token" }, 500);
  }
  return json({ token });
});
