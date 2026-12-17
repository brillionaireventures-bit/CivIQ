// All third-party calls routed through Supabase edge functions, wrapped in smartFetch.
// Falls back to mock data on any error so the UI stays alive.
import { supabase } from "@/integrations/supabase/client";
import { smartFetch } from "@/lib/smartFetch";
import { TTL } from "@/lib/ttl";
import { getMemberBio } from "@/services/legislatorProfileService";
import type { CountryProfile, NewsItem, Leader } from "../types";

// ─── World Leaders (AI-compiled) ──────────────────────────────────────────────
export interface WorldLeader {
  name: string;
  title: string;
  jurisdiction: string;
  level: "national" | "regional";
  party: string;
  keyIssues: string[];
  termEnd: string;
  verified: boolean;
  /** Who Google Search says holds this role now, when it disagrees with `name`. */
  currentHolder?: string;
  /** True when Google Search confirmed or disputed this entry. */
  checkedWithSearch?: boolean;
}

export interface WorldLeadersResponse {
  leaders: WorldLeader[];
  legislature?: { chambers: { name: string; seats: number }[]; nextElection: string };
}

async function invokeWorldLeaders(country: string, level: "national" | "regional"): Promise<WorldLeadersResponse> {
  const { data, error } = await supabase.functions.invoke("world-leaders", {
    body: { country, level },
  });
  if (error) throw error;
  return {
    leaders: (data?.leaders ?? []) as WorldLeader[],
    legislature: data?.legislature,
  };
}

export async function fetchWorldLeaders(country: string): Promise<WorldLeadersResponse> {
  try {
    return await smartFetch<WorldLeadersResponse>(
      `world-leaders:national:${country}`,
      () => invokeWorldLeaders(country, "national"),
      TTL.WORLD_LEADERS,
    );
  } catch {
    return { leaders: [] };
  }
}

export async function fetchRegionalLeaders(country: string): Promise<WorldLeadersResponse> {
  try {
    return await smartFetch<WorldLeadersResponse>(
      `world-leaders:regional:${country}`,
      () => invokeWorldLeaders(country, "regional"),
      TTL.WORLD_LEADERS,
    );
  } catch {
    return { leaders: [] };
  }
}

export async function prefetchWorldLeaders(country: string): Promise<void> {
  try {
    await fetchWorldLeaders(country);
  } catch {
    /* noop */
  }
}

// ─── News ─────────────────────────────────────────────────────────────────────
export async function fetchCountryNews(country: CountryProfile): Promise<NewsItem[]> {
  const key = `news:country:${country.code}`;
  try {
    return await smartFetch<NewsItem[]>(
      key,
      async () => {
        const { data, error } = await supabase.functions.invoke("newsdata-api", {
          body: { country: country.code, topics: country.newsTopics },
        });
        if (error) throw error;
        const items = (data?.articles ?? []) as NewsItem[];
        return items.length ? items : getMockNews(country.code);
      },
      TTL.NEWS_BY_COUNTRY,
    );
  } catch {
    return getMockNews(country.code);
  }
}

function getMockNews(countryCode: string): NewsItem[] {
  return [
    {
      id: `${countryCode}-n1`,
      title: `Latest developments in ${countryCode}`,
      summary: "Regional news and political updates are being monitored in real time.",
      source: "Global Monitor",
      url: "#",
      publishedAt: new Date().toISOString(),
      tags: ["International"],
      countryCode,
      sentiment: "neutral",
    },
  ];
}

// ─── AI Country Briefing ──────────────────────────────────────────────────────
export async function generateCountryBriefing(country: CountryProfile): Promise<string> {
  const key = `briefing:country:${country.code}`;
  try {
    return await smartFetch<string>(
      key,
      async () => {
        const { data, error } = await supabase.functions.invoke("country-briefing", {
          body: { country, mode: "briefing" },
        });
        if (error) throw error;
        return (data?.text as string) || country.currentSituation;
      },
      TTL.COUNTRY_PROFILE,
    );
  } catch {
    return country.currentSituation;
  }
}

// ─── AI Leader Bio ────────────────────────────────────────────────────────────
export async function enrichLeaderBio(leader: Leader): Promise<Leader> {
  if (leader.bio && leader.issues?.length > 0) return leader;
  const key = `bio:leader:${leader.id}`;
  try {
    const enriched = await smartFetch<{ bio: string; issues: string[] }>(
      key,
      async () => {
        // Members of Congress: a factual Wikipedia summary, no AI needed.
        const bioguide = leader.id.startsWith("cong-") ? leader.id.slice(5) : null;
        if (bioguide) {
          const wiki = await getMemberBio(bioguide);
          if (wiki) return { bio: wiki.text, issues: leader.issues ?? [] };
        }
        const { data, error } = await supabase.functions.invoke("country-briefing", {
          body: { mode: "bio", leader },
        });
        if (error) throw error;
        const bio = ((data?.bio as string) ?? "").trim();
        // Throw instead of returning "" so a failed AI call (no credit, model busy)
        // isn't cached as a blank bio for a week.
        if (!bio) throw new Error((data?.error as string) ?? "empty bio");
        return { bio, issues: (data?.issues as string[]) ?? [] };
      },
      TTL.LEGISLATOR_BIO,
    );
    if (!enriched.bio) {
      // Older builds cached failed lookups as "" for a week; drop those so we retry.
      try {
        localStorage.removeItem(`civiq:${key}`);
      } catch {
        /* storage unavailable */
      }
    }
    return { ...leader, bio: enriched.bio || leader.bio, issues: enriched.issues?.length ? enriched.issues : leader.issues };
  } catch {
    return leader;
  }
}

// ─── Local leaders by zip ─────────────────────────────────────────────────────
export interface LocalLeadersResult {
  leaders: Leader[];
  geo?: { lat: number; lng: number; state: string; congressional_district?: string };
  census?: { population: number; median_income: number; median_age: number };
  voterInfo?: { polling_locations?: unknown[]; election?: unknown; contests?: unknown[] };
}

export async function fetchLocalLeadersByZip(zip: string): Promise<Leader[]> {
  const result = await fetchLocalData(zip);
  return result.leaders;
}

export async function fetchLocalData(zip: string): Promise<LocalLeadersResult> {
  const key = `local:zip:${zip}`;
  try {
    return await smartFetch<LocalLeadersResult>(
      key,
      async () => {
        const [leadersRes, geoRes, censusRes, voterRes] = await Promise.all([
          supabase.functions.invoke("openstates-api", { body: { zip } }),
          supabase.functions.invoke("geocodio-proxy", { body: { zip } }),
          supabase.functions.invoke("census-proxy", { body: { zip } }),
          supabase.functions.invoke("voter-info", { body: { address: zip } }),
        ]);
        const leaders = (leadersRes.data?.leaders ?? []) as Leader[];
        return {
          leaders,
          geo: geoRes.data ?? undefined,
          census: censusRes.data ?? undefined,
          voterInfo: voterRes.data ?? undefined,
        };
      },
      TTL.DISTRICT_OFFICIALS,
    );
  } catch {
    return { leaders: [] };
  }
}

// ─── Campaign finance (US officials only) ─────────────────────────────────────
export interface CampaignFinance {
  total_raised: number;
  top_industries: string[];
}

export async function fetchCampaignFinance(leader: Leader): Promise<CampaignFinance | null> {
  if (leader.countryCode && leader.countryCode !== "US") return null;
  const key = `finance:${leader.id}`;
  try {
    return await smartFetch<CampaignFinance | null>(
      key,
      async () => {
        const { data, error } = await supabase.functions.invoke("openfec-proxy", {
          body: {
            name: leader.name,
            state: leader.state ?? "",
            office: leader.level === "national" || leader.level === "federal" ? "P" : "H",
          },
        });
        if (error) throw error;
        return (data as CampaignFinance) ?? null;
      },
      TTL.CAMPAIGN_FINANCE,
    );
  } catch {
    return null;
  }
}

// ─── Bills (LegiScan) ─────────────────────────────────────────────────────────
export interface BillSummary {
  bill_id: string | number;
  title: string;
  status: string;
  last_action: string;
  sponsors: string[];
}

export async function fetchBills(state: string, query: string): Promise<BillSummary[]> {
  const key = `bills:${state}:${query}`;
  try {
    return await smartFetch<BillSummary[]>(
      key,
      async () => {
        const { data, error } = await supabase.functions.invoke("legiscan-proxy", {
          body: { state, query },
        });
        if (error) throw error;
        return (data?.bills ?? []) as BillSummary[];
      },
      TTL.BILL_DETAILS,
    );
  } catch {
    return [];
  }
}

// ─── Background prefetch (used by WorldMap hover) ─────────────────────────────
export async function prefetchCountry(country: CountryProfile): Promise<void> {
  try {
    await Promise.allSettled([fetchCountryNews(country), generateCountryBriefing(country)]);
  } catch {
    /* noop */
  }
}
