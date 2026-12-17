// Reads a function secret by its standard name, or by the friendly label it
// was saved under in the Supabase dashboard (e.g. "Anthropic").
const ALIASES: Record<string, string[]> = {
  ANTHROPIC_API_KEY: ["Anthropic"],
  API_DATA_GOV_KEY: ["Congress.gov"],
  OPENSTATES_KEY: ["Open States"],
  LEGISCAN_KEY: ["LegiScan"],
  NEWSAPI_KEY: ["NewsAPI"],
  NEWSDATA_KEY: ["NewsData", "newsdata.io"],
  GOOGLE_CIVIC_KEY: ["Google Civic Information"],
  OPENFEC_KEY: ["OpenFEC"],
  CENSUS_KEY: ["Census Bureau"],
  MAPBOX_TOKEN: ["Mapbox"],
  GEOCODIO_KEY: ["Geocodio"],
  GEMINI_API_KEY: ["Gemini", "Google AI Studio"],
};

export function getSecret(name: string): string | undefined {
  for (const n of [name, ...(ALIASES[name] ?? [])]) {
    try {
      const v = Deno.env.get(n);
      if (v && v.trim()) return v.trim();
    } catch {
      /* invalid name on this runtime: try the next one */
    }
  }
  return undefined;
}
