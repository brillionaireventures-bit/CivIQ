import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

// Precision-first "Find My Rep" lookup.
// Inputs supported (in order of accuracy):
//   1. lat/lon  (browser geolocation)   → Census coordinates endpoint
//   2. structured address (street/city/state/zip) → Census `address` endpoint
//   3. one-line address string          → Census `onelineaddress` endpoint
//   4. ZIP-only                         → Zippopotam centroid + Census coords,
//                                          plus split-ZIP detection
//
// Response envelope:
//   { offices, officials, precision, matchedAddress?, state?, district?,
//     splitZip?: { districts: number[] } }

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

interface GeoMatch {
  state: string;
  district: number | null;
  matchedAddress?: string;
}

function extractDistrict(geos: Record<string, Array<Record<string, unknown>>>): number | null {
  for (const key of Object.keys(geos)) {
    if (/Congressional Districts/i.test(key)) {
      const entry = geos[key]?.[0];
      if (!entry) continue;
      const cd = (entry["BASENAME"] ?? entry["CD119"] ?? entry["CD118"] ?? entry["CD"]) as
        | string
        | number
        | undefined;
      if (cd !== undefined && cd !== null) {
        const n = Number(cd);
        if (!Number.isNaN(n)) return n;
      }
    }
  }
  return null;
}

function extractAllDistricts(geos: Record<string, Array<Record<string, unknown>>>): number[] {
  const out: number[] = [];
  for (const key of Object.keys(geos)) {
    if (/Congressional Districts/i.test(key)) {
      for (const entry of geos[key] ?? []) {
        const cd = (entry["BASENAME"] ?? entry["CD119"] ?? entry["CD118"] ?? entry["CD"]) as
          | string
          | number
          | undefined;
        const n = Number(cd);
        if (!Number.isNaN(n) && !out.includes(n)) out.push(n);
      }
    }
  }
  return out;
}

async function censusByCoords(lon: number, lat: number): Promise<GeoMatch | null> {
  const u = new URL("https://geocoding.geo.census.gov/geocoder/geographies/coordinates");
  u.searchParams.set("x", String(lon));
  u.searchParams.set("y", String(lat));
  u.searchParams.set("benchmark", "Public_AR_Current");
  u.searchParams.set("vintage", "Current_Current");
  u.searchParams.set("layers", "all");
  u.searchParams.set("format", "json");
  for (let i = 0; i < 3; i++) {
    const r = await fetch(u.toString());
    if (r.ok) {
      const j = (await r.json()) as {
        result?: { geographies?: Record<string, Array<Record<string, unknown>>> };
      };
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

async function geocodeOneline(address: string): Promise<GeoMatch | null> {
  const u = new URL("https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress");
  u.searchParams.set("address", address);
  u.searchParams.set("benchmark", "Public_AR_Current");
  u.searchParams.set("vintage", "Current_Current");
  u.searchParams.set("layers", "all");
  u.searchParams.set("format", "json");
  const r = await fetch(u.toString());
  if (!r.ok) return null;
  const j = (await r.json()) as CensusGeoResult;
  const m = j.result?.addressMatches?.[0];
  if (!m) return null;
  const state = (m.addressComponents?.state ?? "").toUpperCase();
  return {
    state,
    district: extractDistrict(m.geographies ?? {}),
    matchedAddress: m.matchedAddress,
  };
}

// Structured-address endpoint — more precise than oneline because the parts
// are parsed for us. Used by authoritative tools.
async function geocodeStructured(parts: {
  street: string;
  city?: string;
  state: string;
  zip: string;
}): Promise<GeoMatch | null> {
  const u = new URL("https://geocoding.geo.census.gov/geocoder/geographies/address");
  u.searchParams.set("street", parts.street);
  if (parts.city) u.searchParams.set("city", parts.city);
  u.searchParams.set("state", parts.state);
  u.searchParams.set("zip", parts.zip);
  u.searchParams.set("benchmark", "Public_AR_Current");
  u.searchParams.set("vintage", "Current_Current");
  u.searchParams.set("layers", "all");
  u.searchParams.set("format", "json");
  const r = await fetch(u.toString());
  if (!r.ok) return null;
  const j = (await r.json()) as CensusGeoResult;
  const m = j.result?.addressMatches?.[0];
  if (!m) return null;
  const state = (m.addressComponents?.state ?? parts.state).toUpperCase();
  return {
    state,
    district: extractDistrict(m.geographies ?? {}),
    matchedAddress: m.matchedAddress,
  };
}

// Detect whether a ZIP's ZCTA intersects multiple congressional districts.
// Uses Census TIGERweb MapServer's spatial intersect with the ZCTA polygon.
// Cached per-ZIP in memory for 24h.
const splitZipCache = new Map<string, { districts: number[]; at: number }>();
const SPLIT_ZIP_TTL = 24 * 60 * 60 * 1000;

async function detectSplitZip(zip: string): Promise<number[]> {
  const cached = splitZipCache.get(zip);
  if (cached && Date.now() - cached.at < SPLIT_ZIP_TTL) return cached.districts;
  try {
    // Look up ZCTA polygon, then query CD layer with that geometry.
    const zctaUrl = new URL(
      "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/PUMA_TAD_TAZ_UGA_ZCTA/MapServer/0/query",
    );
    zctaUrl.searchParams.set("where", `ZCTA5='${zip}'`);
    zctaUrl.searchParams.set("outFields", "ZCTA5");
    zctaUrl.searchParams.set("returnGeometry", "true");
    zctaUrl.searchParams.set("f", "json");
    const zctaRes = await fetch(zctaUrl.toString());
    if (!zctaRes.ok) return [];
    const zctaJson = (await zctaRes.json()) as {
      features?: Array<{ geometry?: unknown }>;
    };
    const geom = zctaJson.features?.[0]?.geometry;
    if (!geom) return [];

    const cdUrl = new URL(
      "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/State_County/MapServer/0/query",
    );
    // Try the 119th CD layer; falls back to 0 features which we treat as no split.
    const cdLayerUrl =
      "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Legislative/MapServer/0/query";
    const params = new URLSearchParams({
      geometry: JSON.stringify(geom),
      geometryType: "esriGeometryPolygon",
      spatialRel: "esriSpatialRelIntersects",
      outFields: "BASENAME,CD119,CD118",
      returnGeometry: "false",
      f: "json",
    });
    void cdUrl;
    const cdRes = await fetch(`${cdLayerUrl}?${params.toString()}`);
    if (!cdRes.ok) return [];
    const cdJson = (await cdRes.json()) as {
      features?: Array<{ attributes?: Record<string, unknown> }>;
    };
    const districts: number[] = [];
    for (const f of cdJson.features ?? []) {
      const a = f.attributes ?? {};
      const cd = (a["BASENAME"] ?? a["CD119"] ?? a["CD118"]) as string | number | undefined;
      const n = Number(cd);
      if (!Number.isNaN(n) && !districts.includes(n)) districts.push(n);
    }
    splitZipCache.set(zip, { districts, at: Date.now() });
    return districts;
  } catch (e) {
    console.warn("detectSplitZip error", e);
    return [];
  }
}

async function zipLookup(zip: string): Promise<GeoMatch | null> {
  const r = await fetch(`https://api.zippopotam.us/us/${zip}`);
  if (!r.ok) return null;
  const j = (await r.json()) as {
    places?: Array<{ latitude: string; longitude: string; "state abbreviation": string }>;
  };
  const place = j.places?.[0];
  if (!place) return null;
  const lat = Number(place.latitude);
  const lon = Number(place.longitude);
  const state = place["state abbreviation"].toUpperCase();
  const fromCensus = await censusByCoords(lon, lat);
  return { state, district: fromCensus?.district ?? null };
}

function buildPayload(
  geo: GeoMatch,
  legislators: Legislator[],
  extras: Record<string, unknown>,
) {
  const stateAbbr = geo.state.toUpperCase();
  const stateLower = stateAbbr.toLowerCase();
  const officials: CivicOfficial[] = [];
  const offices: CivicOffice[] = [];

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

  return {
    offices,
    officials,
    state: stateAbbr,
    district: geo.district,
    matchedAddress: geo.matchedAddress,
    ...extras,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const url = new URL(req.url);
    const sp = url.searchParams;

    const lat = sp.get("lat");
    const lon = sp.get("lon");
    const street = (sp.get("street") ?? "").trim();
    const city = (sp.get("city") ?? "").trim();
    const stateParam = (sp.get("state") ?? "").trim().toUpperCase();
    const zip = (sp.get("zip") ?? "").trim();
    const address = (sp.get("address") ?? "").trim();

    const legislators = await getLegislators();

    // 1. Coordinates path (most accurate)
    if (lat && lon) {
      const la = Number(lat);
      const lo = Number(lon);
      if (Number.isNaN(la) || Number.isNaN(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) {
        return new Response(JSON.stringify({ error: "invalid lat/lon" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const geo = await censusByCoords(lo, la);
      if (!geo) {
        return new Response(JSON.stringify({ error: "Could not resolve coordinates" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify(buildPayload(geo, legislators, { precision: "coords" })),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // 2. Structured address path
    if (street && stateParam && zip) {
      if (!/^\d{5}(-\d{4})?$/.test(zip) || !/^[A-Z]{2}$/.test(stateParam)) {
        return new Response(JSON.stringify({ error: "invalid state or zip" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      let geo = await geocodeStructured({ street, city, state: stateParam, zip });
      // Fallback to oneline if structured fails
      if (!geo) {
        const oneline = [street, city, stateParam, zip].filter(Boolean).join(", ");
        geo = await geocodeOneline(oneline);
      }
      if (!geo || !geo.state) {
        return new Response(
          JSON.stringify({
            error:
              "We couldn't match that address. Double-check the street number, state, and ZIP.",
          }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      return new Response(
        JSON.stringify(buildPayload(geo, legislators, { precision: "exact" })),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // 3. One-line address OR ZIP-only via `address` param
    if (address && address.length <= 200) {
      const isZip = /^\d{5}$/.test(address);
      if (isZip) {
        const geo = await zipLookup(address);
        if (!geo || !geo.state) {
          return new Response(JSON.stringify({ error: "Could not resolve ZIP" }), {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const splitDistricts = await detectSplitZip(address);
        const isSplit = splitDistricts.length > 1;
        return new Response(
          JSON.stringify(
            buildPayload(geo, legislators, {
              precision: isSplit ? "split_zip" : "zip_single",
              ...(isSplit ? { splitZip: { districts: splitDistricts } } : {}),
            }),
          ),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const geo = await geocodeOneline(address);
      if (!geo || !geo.state) {
        return new Response(JSON.stringify({ error: "Could not geocode address" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify(buildPayload(geo, legislators, { precision: "exact" })),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        error: "Provide lat+lon, street+state+zip, or address",
      }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("civic-api error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
