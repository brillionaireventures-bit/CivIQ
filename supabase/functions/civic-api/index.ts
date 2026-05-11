import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

// Free stack:
// 1. U.S. Census Geocoder (no key) -> lat/lng + Congressional District
// 2. @unitedstates/congress-legislators (public JSON) -> legislator details

interface CivicOfficial {
  name: string;
  party?: string;
  phones?: string[];
  urls?: string[];
  photoUrl?: string;
  channels?: { type: string; id: string }[];
  bioguideId?: string;
}
interface CivicOffice {
  name: string;
  divisionId: string;
  levels?: string[];
  roles?: string[];
  officialIndices: number[];
}

interface Legislator {
  id?: { bioguide?: string };
  name?: { official_full?: string; first?: string; last?: string };
  bio?: { gender?: string };
  terms?: Array<{
    type: "sen" | "rep";
    start: string;
    end: string;
    state: string;
    district?: number;
    party?: string;
    url?: string;
    phone?: string;
    contact_form?: string;
  }>;
}

let legislatorsCache: Legislator[] | null = null;
let legislatorsCacheAt = 0;
const CACHE_MS = 6 * 60 * 60 * 1000; // 6h

async function getLegislators(): Promise<Legislator[]> {
  if (legislatorsCache && Date.now() - legislatorsCacheAt < CACHE_MS) return legislatorsCache;
  const r = await fetch("https://unitedstates.github.io/congress-legislators/legislators-current.json");
  if (!r.ok) throw new Error(`legislators fetch failed: ${r.status}`);
  legislatorsCache = await r.json() as Legislator[];
  legislatorsCacheAt = Date.now();
  return legislatorsCache;
}

function partyFull(p?: string): string | undefined {
  if (!p) return undefined;
  const s = p.toLowerCase();
  if (s.startsWith("d")) return "Democratic Party";
  if (s.startsWith("r")) return "Republican Party";
  if (s.startsWith("i")) return "Independent";
  return p;
}

function legislatorToOfficial(l: Legislator, term: NonNullable<Legislator["terms"]>[number]): CivicOfficial {
  const name = l.name?.official_full || `${l.name?.first ?? ""} ${l.name?.last ?? ""}`.trim() || "Unknown";
  const urls: string[] = [];
  if (term.url) urls.push(term.url);
  if (term.contact_form) urls.push(term.contact_form);
  const bioguide = l.id?.bioguide;
  return {
    name,
    party: partyFull(term.party),
    phones: term.phone ? [term.phone] : [],
    urls,
    photoUrl: bioguide
      ? `https://unitedstates.github.io/images/congress/225x275/${bioguide}.jpg`
      : undefined,
    channels: [],
    bioguideId: bioguide,
  };
}

interface CensusGeoResult {
  result?: {
    addressMatches?: Array<{
      coordinates?: { x: number; y: number };
      addressComponents?: { state?: string; zip?: string };
      matchedAddress?: string;
      geographies?: Record<string, Array<Record<string, unknown>>>;
    }>;
  };
}

function extractDistrict(geos: Record<string, Array<Record<string, unknown>>>): number | null {
  for (const key of Object.keys(geos)) {
    if (/Congressional Districts/i.test(key)) {
      const entry = geos[key]?.[0];
      if (!entry) continue;
      const cd = (entry["BASENAME"] ?? entry["CD119"] ?? entry["CD118"] ?? entry["CD"]) as string | number | undefined;
      if (cd !== undefined && cd !== null) {
        const n = Number(cd);
        if (!Number.isNaN(n)) return n;
      }
    }
  }
  return null;
}

async function censusByCoords(lon: number, lat: number): Promise<{ state: string; district: number | null } | null> {
  const u = new URL("https://geocoding.geo.census.gov/geocoder/geographies/coordinates");
  u.searchParams.set("x", String(lon));
  u.searchParams.set("y", String(lat));
  u.searchParams.set("benchmark", "Public_AR_Current");
  u.searchParams.set("vintage", "Current_Current");
  u.searchParams.set("layers", "all");
  u.searchParams.set("format", "json");
  // Census API can flake — retry a couple of times
  for (let i = 0; i < 3; i++) {
    const r = await fetch(u.toString());
    if (r.ok) {
      const j = await r.json() as { result?: { geographies?: Record<string, Array<Record<string, unknown>>> } };
      const geos = j.result?.geographies;
      if (geos) {
        const states = geos["States"]?.[0];
        const stusab = (states?.["STUSAB"] ?? states?.["BASENAME"]) as string | undefined;
        return { state: (stusab ?? "").toUpperCase(), district: extractDistrict(geos) };
      }
    }
    await new Promise((res) => setTimeout(res, 500));
  }
  return null;
}

async function geocodeAddress(address: string): Promise<{ state: string; district: number | null } | null> {
  const u = new URL("https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress");
  u.searchParams.set("address", address);
  u.searchParams.set("benchmark", "Public_AR_Current");
  u.searchParams.set("vintage", "Current_Current");
  u.searchParams.set("layers", "all");
  u.searchParams.set("format", "json");

  const r = await fetch(u.toString());
  if (!r.ok) return null;
  const j = await r.json() as CensusGeoResult;
  const m = j.result?.addressMatches?.[0];
  if (!m) return null;
  const state = (m.addressComponents?.state ?? "").toUpperCase();
  return { state, district: extractDistrict(m.geographies ?? {}) };
}

async function zipLookup(zip: string): Promise<{ state: string; district: number | null } | null> {
  // Zippopotam.us is free, no key
  const r = await fetch(`https://api.zippopotam.us/us/${zip}`);
  if (!r.ok) return null;
  const j = await r.json() as { places?: Array<{ latitude: string; longitude: string; "state abbreviation": string }> };
  const place = j.places?.[0];
  if (!place) return null;
  const lat = Number(place.latitude);
  const lon = Number(place.longitude);
  const state = place["state abbreviation"].toUpperCase();
  const fromCensus = await censusByCoords(lon, lat);
  return { state, district: fromCensus?.district ?? null };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const url = new URL(req.url);
    const address = (url.searchParams.get("address") ?? "").trim();
    if (!address || address.length > 200) {
      return new Response(JSON.stringify({ error: "address required (1-200 chars)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ZIP-only inputs go straight to the ZIP path; otherwise try the address geocoder first
    const isZip = /^\d{5}$/.test(address);
    let geo = isZip ? await zipLookup(address) : await geocodeAddress(address);
    if (!geo) geo = isZip ? await geocodeAddress(address) : await zipLookup(address);
    if (!geo || !geo.state) {
      return new Response(JSON.stringify({ error: "Could not geocode address" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const legislators = await getLegislators();
    const stateAbbr = geo.state.toUpperCase();
    const stateLower = stateAbbr.toLowerCase();

    const officials: CivicOfficial[] = [];
    const offices: CivicOffice[] = [];

    // Find current senators for this state
    for (const l of legislators) {
      const term = l.terms?.[l.terms.length - 1];
      if (!term) continue;
      if (term.type === "sen" && term.state.toUpperCase() === stateAbbr) {
        const idx = officials.length;
        officials.push(legislatorToOfficial(l, term));
        offices.push({
          name: `U.S. Senator — ${stateAbbr}`,
          divisionId: `ocd-division/country:us/state:${stateLower}`,
          levels: ["country"],
          roles: ["legislatorUpperBody"],
          officialIndices: [idx],
        });
      }
    }

    // Find House rep for this district
    if (geo.district !== null) {
      for (const l of legislators) {
        const term = l.terms?.[l.terms.length - 1];
        if (!term) continue;
        if (
          term.type === "rep" &&
          term.state.toUpperCase() === stateAbbr &&
          Number(term.district) === Number(geo.district)
        ) {
          const idx = officials.length;
          officials.push(legislatorToOfficial(l, term));
          offices.push({
            name: `U.S. House Representative — ${stateAbbr}-${geo.district}`,
            divisionId: `ocd-division/country:us/state:${stateLower}/cd:${geo.district}`,
            levels: ["country"],
            roles: ["legislatorLowerBody"],
            officialIndices: [idx],
          });
        }
      }
    }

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
