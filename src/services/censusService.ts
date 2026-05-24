import { supabase } from "@/integrations/supabase/client";

const FN = "census-api";

// Minimal state-abbr → FIPS lookup for the 50 states + DC.
const STATE_FIPS: Record<string, string> = {
  AL: "01", AK: "02", AZ: "04", AR: "05", CA: "06", CO: "08", CT: "09",
  DE: "10", DC: "11", FL: "12", GA: "13", HI: "15", ID: "16", IL: "17",
  IN: "18", IA: "19", KS: "20", KY: "21", LA: "22", ME: "23", MD: "24",
  MA: "25", MI: "26", MN: "27", MS: "28", MO: "29", MT: "30", NE: "31",
  NV: "32", NH: "33", NJ: "34", NM: "35", NY: "36", NC: "37", ND: "38",
  OH: "39", OK: "40", OR: "41", PA: "42", RI: "44", SC: "45", SD: "46",
  TN: "47", TX: "48", UT: "49", VT: "50", VA: "51", WA: "53", WV: "54",
  WI: "55", WY: "56",
};

export function stateFips(abbr?: string | null): string | null {
  if (!abbr) return null;
  return STATE_FIPS[abbr.toUpperCase()] ?? null;
}

export interface DistrictStats {
  population: number;
  medianIncome: number | null;
  povertyCount: number | null;
}

export async function getDistrictStats(
  stateAbbr: string,
  district?: string | number | null,
): Promise<DistrictStats | null> {
  const fips = stateFips(stateAbbr);
  if (!fips) return null;
  const params: Record<string, string> = { state: fips };
  if (district != null && String(district).length) {
    params.district = String(district).padStart(2, "0");
  }
  try {
    const search = new URLSearchParams(params).toString();
    const { data, error } = await supabase.functions.invoke(`${FN}?${search}`, {
      method: "GET",
    });
    if (error) throw error;
    // Census returns [["NAME","B19013_001E","B17001_002E","B01003_001E",...], [...]]
    if (!Array.isArray(data) || data.length < 2) return null;
    const row = data[1];
    const median = Number(row[1]);
    const poverty = Number(row[2]);
    const pop = Number(row[3]);
    return {
      population: Number.isFinite(pop) ? pop : 0,
      medianIncome: Number.isFinite(median) && median > 0 ? median : null,
      povertyCount: Number.isFinite(poverty) && poverty > 0 ? poverty : null,
    };
  } catch (e) {
    console.warn("getDistrictStats failed", e);
    return null;
  }
}
