import { getSecret } from "../_shared/env.ts";
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders, json } from "../_shared/cors.ts";

const Body = z.object({ zip: z.string().min(3).max(10) });

interface Leader {
  id: string;
  name: string;
  title: string;
  level: string;
  jurisdiction: string;
  country: string;
  countryCode: string;
  party: string;
  district?: string;
  state?: string;
  avatar: string;
  avatarBg: string;
  bio: string;
  issues: string[];
  website?: string;
  phone?: string;
  photoUrl?: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const osKey = getSecret("OPENSTATES_KEY");
    if (!osKey) return json({ error: "OPENSTATES_KEY not configured" }, 500);
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { zip } = parsed.data;

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    // 1) Geocode zip via geocodio-proxy to obtain lat/lng + state
    const { data: geo } = await supabase.functions.invoke("geocodio-proxy", { body: { zip } });
    const lat = geo?.lat as number | undefined;
    const lng = geo?.lng as number | undefined;
    const state = (geo?.state as string | undefined) ?? "";

    const leaders: Leader[] = [];

    // 2) OpenStates state legislators by geo
    if (lat != null && lng != null) {
      const osUrl = `https://v3.openstates.org/people.geo?lat=${lat}&lng=${lng}&apikey=${osKey}`;
      try {
        const r = await fetch(osUrl);
        if (r.ok) {
          const data = await r.json();
          for (const p of data.results ?? []) {
            const chamber = p.current_role?.org_classification ?? "";
            leaders.push({
              id: `os-${p.id}`,
              name: p.name,
              title: chamber === "upper" ? "State Senator" : chamber === "lower" ? "State Representative" : (p.current_role?.title ?? "State Legislator"),
              level: "state",
              jurisdiction: p.jurisdiction?.name ?? state,
              country: "US",
              countryCode: "US",
              party: p.party ?? "Unknown",
              district: p.current_role?.district ? String(p.current_role.district) : undefined,
              state,
              avatar: "⭐",
              avatarBg: "rgba(13,110,253,0.15)",
              bio: "",
              issues: [],
              website: p.openstates_url,
              photoUrl: p.image,
            });
          }
        }
      } catch (e) {
        console.error("openstates fetch", e);
      }
    }

    // 3) Federal reps via the project's existing congress-api function (by state)
    if (state) {
      try {
        const { data: congress } = await supabase.functions.invoke("congress-api", {
          body: { state },
        });
        const fed = (congress?.leaders ?? congress?.members ?? []) as Leader[];
        leaders.push(...fed);
      } catch (e) {
        console.error("congress-api invoke", e);
      }
    }

    return json({ leaders, state });
  } catch (e) {
    console.error("openstates-api", e);
    return json({ error: (e as Error).message, leaders: [] }, 500);
  }
});
