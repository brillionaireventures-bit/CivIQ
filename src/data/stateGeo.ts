// State capital coordinates + FIPS codes for map / Census lookups.
// Coordinates are the state capital; districtCenter falls back to capital
// (true district centroids would require a TIGER service).

export interface StateGeo {
  fips: string;
  capital: string;
  lat: number;
  lng: number;
}

export const STATE_GEO: Record<string, StateGeo> = {
  AL: { fips: "01", capital: "Montgomery", lat: 32.3777, lng: -86.3006 },
  AK: { fips: "02", capital: "Juneau", lat: 58.3019, lng: -134.4197 },
  AZ: { fips: "04", capital: "Phoenix", lat: 33.4484, lng: -112.074 },
  AR: { fips: "05", capital: "Little Rock", lat: 34.7465, lng: -92.2896 },
  CA: { fips: "06", capital: "Sacramento", lat: 38.5767, lng: -121.4934 },
  CO: { fips: "08", capital: "Denver", lat: 39.7392, lng: -104.9903 },
  CT: { fips: "09", capital: "Hartford", lat: 41.7637, lng: -72.6851 },
  DE: { fips: "10", capital: "Dover", lat: 39.1582, lng: -75.5244 },
  DC: { fips: "11", capital: "Washington", lat: 38.9072, lng: -77.0369 },
  FL: { fips: "12", capital: "Tallahassee", lat: 30.4383, lng: -84.2807 },
  GA: { fips: "13", capital: "Atlanta", lat: 33.749, lng: -84.388 },
  HI: { fips: "15", capital: "Honolulu", lat: 21.3069, lng: -157.8583 },
  ID: { fips: "16", capital: "Boise", lat: 43.615, lng: -116.2023 },
  IL: { fips: "17", capital: "Springfield", lat: 39.7817, lng: -89.6501 },
  IN: { fips: "18", capital: "Indianapolis", lat: 39.7684, lng: -86.1581 },
  IA: { fips: "19", capital: "Des Moines", lat: 41.5868, lng: -93.625 },
  KS: { fips: "20", capital: "Topeka", lat: 39.0473, lng: -95.6752 },
  KY: { fips: "21", capital: "Frankfort", lat: 38.2009, lng: -84.8733 },
  LA: { fips: "22", capital: "Baton Rouge", lat: 30.4515, lng: -91.1871 },
  ME: { fips: "23", capital: "Augusta", lat: 44.3106, lng: -69.7795 },
  MD: { fips: "24", capital: "Annapolis", lat: 38.9784, lng: -76.4922 },
  MA: { fips: "25", capital: "Boston", lat: 42.3601, lng: -71.0589 },
  MI: { fips: "26", capital: "Lansing", lat: 42.7325, lng: -84.5555 },
  MN: { fips: "27", capital: "Saint Paul", lat: 44.9537, lng: -93.09 },
  MS: { fips: "28", capital: "Jackson", lat: 32.2988, lng: -90.1848 },
  MO: { fips: "29", capital: "Jefferson City", lat: 38.5767, lng: -92.1735 },
  MT: { fips: "30", capital: "Helena", lat: 46.5891, lng: -112.0391 },
  NE: { fips: "31", capital: "Lincoln", lat: 40.8136, lng: -96.7026 },
  NV: { fips: "32", capital: "Carson City", lat: 39.1638, lng: -119.7674 },
  NH: { fips: "33", capital: "Concord", lat: 43.2081, lng: -71.5376 },
  NJ: { fips: "34", capital: "Trenton", lat: 40.2206, lng: -74.7597 },
  NM: { fips: "35", capital: "Santa Fe", lat: 35.687, lng: -105.9378 },
  NY: { fips: "36", capital: "Albany", lat: 42.6526, lng: -73.7562 },
  NC: { fips: "37", capital: "Raleigh", lat: 35.7796, lng: -78.6382 },
  ND: { fips: "38", capital: "Bismarck", lat: 46.8083, lng: -100.7837 },
  OH: { fips: "39", capital: "Columbus", lat: 39.9612, lng: -82.9988 },
  OK: { fips: "40", capital: "Oklahoma City", lat: 35.4676, lng: -97.5164 },
  OR: { fips: "41", capital: "Salem", lat: 44.9429, lng: -123.0351 },
  PA: { fips: "42", capital: "Harrisburg", lat: 40.2732, lng: -76.8867 },
  RI: { fips: "44", capital: "Providence", lat: 41.824, lng: -71.4128 },
  SC: { fips: "45", capital: "Columbia", lat: 34.0007, lng: -81.0348 },
  SD: { fips: "46", capital: "Pierre", lat: 44.3683, lng: -100.351 },
  TN: { fips: "47", capital: "Nashville", lat: 36.1627, lng: -86.7816 },
  TX: { fips: "48", capital: "Austin", lat: 30.2672, lng: -97.7431 },
  UT: { fips: "49", capital: "Salt Lake City", lat: 40.7608, lng: -111.891 },
  VT: { fips: "50", capital: "Montpelier", lat: 44.2601, lng: -72.5754 },
  VA: { fips: "51", capital: "Richmond", lat: 37.5407, lng: -77.436 },
  WA: { fips: "53", capital: "Olympia", lat: 47.0379, lng: -122.9007 },
  WV: { fips: "54", capital: "Charleston", lat: 38.3498, lng: -81.6326 },
  WI: { fips: "55", capital: "Madison", lat: 43.0731, lng: -89.4012 },
  WY: { fips: "56", capital: "Cheyenne", lat: 41.14, lng: -104.8202 },
};

// Some Congress.gov endpoints return full state names — map back to USPS code.
const NAME_TO_CODE: Record<string, string> = {};
const FULL_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
  MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma",
  OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
  SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont",
  VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};
for (const [code, name] of Object.entries(FULL_NAMES)) {
  NAME_TO_CODE[name.toLowerCase()] = code;
  NAME_TO_CODE[code.toLowerCase()] = code;
}

export function stateCode(input?: string): string | undefined {
  if (!input) return undefined;
  return NAME_TO_CODE[input.toLowerCase()];
}

export function stateGeo(input?: string): StateGeo | undefined {
  const code = stateCode(input);
  return code ? STATE_GEO[code] : undefined;
}

// Mapbox static map URL helper — proxies through the mapbox-static edge function
// so the Mapbox token stays server-side as a Cloud secret.
export function mapboxStaticUrl(
  lng: number,
  lat: number,
  zoom: number,
  width = 600,
  height = 200,
): string {
  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID as string;
  const params = new URLSearchParams({
    lon: String(lng),
    lat: String(lat),
    zoom: String(zoom),
    width: String(width),
    height: String(height),
  });
  return `https://${projectId}.supabase.co/functions/v1/mapbox-static?${params.toString()}`;
}
