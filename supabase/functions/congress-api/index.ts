import { getSecret } from "../_shared/env.ts";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

const BASE_URL = "https://api.congress.gov/v3";

// Whitelist of allowed endpoint paths (prevents open proxy abuse).
const ALLOWED_ENDPOINTS = new Set([
  "members",
  "bills",
  "sponsored-legislation",
  "member-detail",
  "member-committees",
  "bill-summaries",
  "house-votes",
  "house-vote-members",
  "senate-votes",
  "senate-vote-members",
]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const apiKey = getSecret("API_DATA_GOV_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "API_DATA_GOV_KEY not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // POST { state } branch — returns current House + Senate members for that state
    // as a Leader[] for use by the openstates-api / CivIQ World flow.
    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const state = typeof body?.state === "string" ? body.state.toUpperCase().slice(0, 2) : "";
      if (!state) {
        return new Response(
          JSON.stringify({ error: "state required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const r = await fetch(`${BASE_URL}/member/${state}?api_key=${apiKey}&limit=50&currentMember=true`);
      if (!r.ok) {
        return new Response(
          JSON.stringify({ leaders: [], error: `congress ${r.status}` }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const data = await r.json();
      const leaders = (data.members ?? []).map((m: Record<string, unknown>) => {
        const terms = (m.terms as { item?: Array<{ chamber?: string }> } | undefined)?.item ?? [];
        const chamber = terms[terms.length - 1]?.chamber ?? "";
        const isSenate = chamber.toLowerCase().includes("senate");
        return {
          id: `cong-${m.bioguideId}`,
          name: m.name ?? "",
          title: isSenate ? "US Senator" : "US Representative",
          level: "federal",
          jurisdiction: state,
          country: "US",
          countryCode: "US",
          party: (m.partyName as string) ?? "Unknown",
          state,
          district: (m.district as number | undefined)?.toString(),
          avatar: "🏛️",
          avatarBg: "rgba(220,53,69,0.15)",
          bio: "",
          issues: [],
          photoUrl: (m.depiction as { imageUrl?: string } | undefined)?.imageUrl,
          website: (m.url as string) ?? undefined,
        };
      });
      return new Response(
        JSON.stringify({ leaders, state }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const url = new URL(req.url);
    const endpoint = url.searchParams.get("endpoint") ?? "members";
    const memberId = url.searchParams.get("memberId");
    const limit = url.searchParams.get("limit") ?? "20";
    const congress = url.searchParams.get("congress");
    const session = url.searchParams.get("session");
    const voteNumber = url.searchParams.get("voteNumber");
    const billType = url.searchParams.get("billType");
    const billNumber = url.searchParams.get("billNumber");

    if (!ALLOWED_ENDPOINTS.has(endpoint)) {
      return new Response(
        JSON.stringify({ error: `Unsupported endpoint: ${endpoint}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let path: string;
    switch (endpoint) {
      case "members":
        path = `/member?limit=${encodeURIComponent(limit)}&format=json`;
        break;
      case "bills":
        path = `/bill?limit=${encodeURIComponent(limit)}&sort=updateDate+desc&format=json`;
        break;
      case "sponsored-legislation":
        if (!memberId) {
          return new Response(
            JSON.stringify({ error: "memberId is required for sponsored-legislation" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
        path = `/member/${encodeURIComponent(memberId)}/sponsored-legislation?format=json&limit=${encodeURIComponent(limit)}`;
        break;
      case "member-detail":
        if (!memberId) {
          return new Response(
            JSON.stringify({ error: "memberId is required for member-detail" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
        path = `/member/${encodeURIComponent(memberId)}?format=json`;
        break;
      case "member-committees":
        if (!memberId) {
          return new Response(
            JSON.stringify({ error: "memberId is required for member-committees" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
        path = `/member/${encodeURIComponent(memberId)}/committee-assignments?format=json`;
        break;
      case "bill-summaries":
        if (!congress || !billType || !billNumber) {
          return new Response(
            JSON.stringify({ error: "congress, billType, billNumber required for bill-summaries" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
        path = `/bill/${encodeURIComponent(congress)}/${encodeURIComponent(billType.toLowerCase())}/${encodeURIComponent(billNumber)}/summaries?format=json`;
        break;
      case "house-votes":
      case "senate-votes": {
        if (!congress) {
          return new Response(
            JSON.stringify({ error: "congress required for vote endpoints" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
        const chamber = endpoint === "house-votes" ? "house-vote" : "senate-vote";
        const sessSeg = session ? `/${encodeURIComponent(session)}` : "";
        path = `/${chamber}/${encodeURIComponent(congress)}${sessSeg}?limit=${encodeURIComponent(limit)}&format=json`;
        break;
      }
      case "house-vote-members":
      case "senate-vote-members": {
        if (!congress || !session || !voteNumber) {
          return new Response(
            JSON.stringify({ error: "congress, session, voteNumber required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
        const chamber = endpoint === "house-vote-members" ? "house-vote" : "senate-vote";
        path = `/${chamber}/${encodeURIComponent(congress)}/${encodeURIComponent(session)}/${encodeURIComponent(voteNumber)}/members?format=json`;
        break;
      }
      default:
        path = `/member?limit=${encodeURIComponent(limit)}&format=json`;
    }

    const target = `${BASE_URL}${path}${path.includes("?") ? "&" : "?"}api_key=${apiKey}`;
    const upstream = await fetch(target);
    const text = await upstream.text();

    return new Response(text, {
      status: upstream.status,
      headers: {
        ...corsHeaders,
        "Content-Type": upstream.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch (err) {
    console.error("congress-api error:", err);
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
