import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";

const Body = z.object({
  state: z.string().length(2),
  district: z.string().min(1).max(3),
});

const STATE_FIPS: Record<string, string> = {
  AL: "01", AK: "02", AZ: "04", AR: "05", CA: "06", CO: "08", CT: "09",
  DE: "10", DC: "11", FL: "12", GA: "13", HI: "15", ID: "16", IL: "17",
  IN: "18", IA: "19", KS: "20", KY: "21", LA: "22", ME: "23", MD: "24",
  MA: "25", MI: "26", MN: "27", MS: "28", MO: "29", MT: "30", NE: "31",
  NV: "32", NH: "33", NJ: "34", NM: "35", NY: "36", NC: "37", ND: "38",
  OH: "39", OK: "40", OR: "41", PA: "42", RI: "44", SC: "45", SD: "46",
  TN: "47", TX: "48", UT: "49", VT: "50", VA: "51", WA: "53", WV: "54",
  WI: "55", WY: "56", AS: "60", GU: "66", MP: "69", PR: "72", VI: "78",
};

// Try 119th CD layer first, fall back to any current CD layer variant.
const LAYERS = [
  "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_Current/MapServer/54/query",
  "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Legislative/MapServer/0/query",
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { state, district } = parsed.data;
    const fips = STATE_FIPS[state.toUpperCase()];
    if (!fips) return json({ error: "unknown state" }, 400);
    const cd = district.padStart(2, "0");

    for (const base of LAYERS) {
      // Try multiple field-name conventions (CD119FP, CDFP, BASENAME).
      const whereClauses = [
        `STATE='${fips}' AND CD119FP='${cd}'`,
        `STATE='${fips}' AND CDFP='${cd}'`,
        `STATE='${fips}' AND BASENAME='${Number(cd)}'`,
      ];
      for (const where of whereClauses) {
        const url = `${base}?where=${encodeURIComponent(where)}&outFields=*&outSR=4326&f=geojson`;
        try {
          const r = await fetch(url);
          if (!r.ok) continue;
          const data = await r.json();
          const feature = data?.features?.[0];
          if (feature) return json({ feature });
        } catch {
          /* try next */
        }
      }
    }
    return json({ feature: null });
  } catch (e) {
    console.error("district-boundary", e);
    return json({ error: (e as Error).message }, 500);
  }
});
