import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

interface GeocodioLegislator {
  type?: string; // "representative" | "senator"
  bio?: { first_name?: string; last_name?: string; party?: string };
  contact?: { url?: string; phone?: string; contact_form?: string };
  references?: { bioguide_id?: string };
}
interface GeocodioCD {
  name?: string;
  district_number?: number;
  current_legislators?: GeocodioLegislator[];
}
interface GeocodioStateDistrict {
  name?: string;
  district_number?: string | number;
  current_legislators?: GeocodioLegislator[];
}
interface GeocodioFields {
  congressional_districts?: GeocodioCD[];
  state_legislative_districts?: {
    house?: GeocodioStateDistrict[];
    senate?: GeocodioStateDistrict[];
  };
}
interface GeocodioResult {
  address_components?: { state?: string };
  fields?: GeocodioFields;
}

interface CivicOfficial {
  name: string;
  party?: string;
  phones?: string[];
  urls?: string[];
  photoUrl?: string;
  channels?: { type: string; id: string }[];
}
interface CivicOffice {
  name: string;
  divisionId: string;
  levels?: string[];
  roles?: string[];
  officialIndices: number[];
}

function partyFull(p?: string): string | undefined {
  const s = (p ?? "").toLowerCase();
  if (s.startsWith("d")) return "Democratic Party";
  if (s.startsWith("r")) return "Republican Party";
  if (s.startsWith("i")) return "Independent";
  return p || undefined;
}

function legislatorToOfficial(l: GeocodioLegislator): CivicOfficial {
  const name = `${l.bio?.first_name ?? ""} ${l.bio?.last_name ?? ""}`.trim() || "Unknown";
  const urls: string[] = [];
  if (l.contact?.url) urls.push(l.contact.url);
  if (l.contact?.contact_form) urls.push(l.contact.contact_form);
  return {
    name,
    party: partyFull(l.bio?.party),
    phones: l.contact?.phone ? [l.contact.phone] : [],
    urls,
    channels: [],
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = Deno.env.get("GEOCODIO_KEY");
    if (!key) {
      return new Response(JSON.stringify({ error: "GEOCODIO_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const url = new URL(req.url);
    const address = (url.searchParams.get("address") ?? "").trim();
    if (!address || address.length > 200) {
      return new Response(JSON.stringify({ error: "address required (1-200 chars)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const target = `https://api.geocod.io/v1.7/geocode?q=${encodeURIComponent(address)}&fields=cd,stateleg&api_key=${key}`;
    const r = await fetch(target);
    if (!r.ok) {
      const errText = await r.text();
      console.error("geocodio error", r.status, errText);
      return new Response(JSON.stringify({ error: "Geocodio request failed", status: r.status, detail: errText.slice(0, 500) }), {
        status: r.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const json = await r.json() as { results?: GeocodioResult[] };
    const result = json.results?.[0];
    const fields = result?.fields ?? {};
    const stateAbbr = (result?.address_components?.state ?? "").toLowerCase();

    const officials: CivicOfficial[] = [];
    const offices: CivicOffice[] = [];

    const pushOffice = (
      legislators: GeocodioLegislator[] | undefined,
      mkOffice: (l: GeocodioLegislator) => Omit<CivicOffice, "officialIndices">,
    ) => {
      (legislators ?? []).forEach((l) => {
        const idx = officials.length;
        officials.push(legislatorToOfficial(l));
        offices.push({ ...mkOffice(l), officialIndices: [idx] });
      });
    };

    // Federal: congressional districts
    (fields.congressional_districts ?? []).forEach((cd) => {
      const dist = cd.district_number;
      (cd.current_legislators ?? []).forEach((l) => {
        const isSen = l.type === "senator";
        const idx = officials.length;
        officials.push(legislatorToOfficial(l));
        offices.push({
          name: isSen
            ? `U.S. Senator — ${stateAbbr.toUpperCase()}`
            : `U.S. House Representative — ${stateAbbr.toUpperCase()}-${dist ?? "?"}`,
          divisionId: isSen
            ? `ocd-division/country:us/state:${stateAbbr}`
            : `ocd-division/country:us/state:${stateAbbr}/cd:${dist ?? ""}`,
          levels: ["country"],
          roles: [isSen ? "legislatorUpperBody" : "legislatorLowerBody"],
          officialIndices: [idx],
        });
      });
    });

    // State senate
    pushOffice(
      (fields.state_legislative_districts?.senate ?? []).flatMap((d) =>
        (d.current_legislators ?? []).map((l) => ({ ...l, _district: d.district_number })),
      ) as GeocodioLegislator[],
      (l) => ({
        name: `State Senator — ${stateAbbr.toUpperCase()}-${(l as GeocodioLegislator & { _district?: string | number })._district ?? "?"}`,
        divisionId: `ocd-division/country:us/state:${stateAbbr}/sldu:${(l as GeocodioLegislator & { _district?: string | number })._district ?? ""}`,
        levels: ["administrativeArea1"],
        roles: ["legislatorUpperBody"],
      }),
    );

    // State house
    pushOffice(
      (fields.state_legislative_districts?.house ?? []).flatMap((d) =>
        (d.current_legislators ?? []).map((l) => ({ ...l, _district: d.district_number })),
      ) as GeocodioLegislator[],
      (l) => ({
        name: `State Representative — ${stateAbbr.toUpperCase()}-${(l as GeocodioLegislator & { _district?: string | number })._district ?? "?"}`,
        divisionId: `ocd-division/country:us/state:${stateAbbr}/sldl:${(l as GeocodioLegislator & { _district?: string | number })._district ?? ""}`,
        levels: ["administrativeArea1"],
        roles: ["legislatorLowerBody"],
      }),
    );

    return new Response(JSON.stringify({ offices, officials }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("civic-api error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
