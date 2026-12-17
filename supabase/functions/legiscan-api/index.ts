import { getSecret } from "../_shared/env.ts";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

const ALLOWED_OPS = new Set([
  "getMasterList",
  "getRollCall",
  "getBill",
  "getSessionList",
  "getSessionPeople",
  "getPerson",
]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = getSecret("LEGISCAN_KEY");
    if (!key) {
      return new Response(JSON.stringify({ error: "LEGISCAN_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const url = new URL(req.url);
    const op = url.searchParams.get("op") ?? "getMasterList";
    if (!ALLOWED_OPS.has(op)) {
      return new Response(JSON.stringify({ error: `Unsupported op: ${op}` }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const params = new URLSearchParams({ key, op });
    const state = url.searchParams.get("state");
    const id = url.searchParams.get("id");
    const sessionId = url.searchParams.get("sessionId");
    if (state) params.set("state", state);
    if (id) params.set("id", id);
    if (sessionId) params.set("id", sessionId); // legiscan uses 'id' for session_id too
    const target = `https://api.legiscan.com/?${params.toString()}`;
    const r = await fetch(target);
    const text = await r.text();
    return new Response(text, {
      status: r.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("legiscan-api error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
