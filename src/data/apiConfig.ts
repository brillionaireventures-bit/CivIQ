// Frontend config for the Congress API.
// The api.data.gov key lives in the backend (Supabase function secret: API_DATA_GOV_KEY)
// and is used by the `congress-api` edge function. The browser never sees it.

import { supabase } from "@/integrations/supabase/client";

export const API_CONFIG = {
  EDGE_FUNCTION: "congress-api",
} as const;

type Endpoint =
  | "members"
  | "bills"
  | "sponsored-legislation"
  | "member-detail"
  | "bill-summaries";

interface InvokeOptions {
  memberId?: string;
  limit?: number;
  congress?: number | string;
  billType?: string;
  billNumber?: number | string;
}

async function callCongress<T = unknown>(
  endpoint: Endpoint | string,
  opts: InvokeOptions & { session?: number | string; voteNumber?: number | string } = {},
): Promise<T> {
  const params = new URLSearchParams({ endpoint });
  if (opts.memberId) params.set("memberId", opts.memberId);
  if (opts.limit) params.set("limit", String(opts.limit));
  if (opts.congress) params.set("congress", String(opts.congress));
  if (opts.billType) params.set("billType", String(opts.billType));
  if (opts.billNumber) params.set("billNumber", String(opts.billNumber));
  if (opts.session) params.set("session", String(opts.session));
  if (opts.voteNumber) params.set("voteNumber", String(opts.voteNumber));

  const { data, error } = await supabase.functions.invoke(
    `${API_CONFIG.EDGE_FUNCTION}?${params.toString()}`,
    { method: "GET" },
  );

  if (error) throw error;
  return data as T;
}

export interface CongressMember {
  bioguideId: string;
  name: string;
  state: string;
  district?: number;
  partyName?: string;
  terms?: { item?: Array<{ chamber?: string; startYear?: number; endYear?: number }> };
  url?: string;
  depiction?: { imageUrl?: string; attribution?: string };
}

export interface CongressMemberDetail extends CongressMember {
  directOrderName?: string;
  invertedOrderName?: string;
  honorificName?: string;
  birthYear?: string;
  officialWebsiteUrl?: string;
  addressInformation?: {
    officeAddress?: string;
    city?: string;
    district?: string;
    zipCode?: string;
    phoneNumber?: string;
  };
  partyHistory?: Array<{ partyName?: string; startYear?: number }>;
  leadership?: Array<{ type?: string; congress?: number }>;
}

export interface SponsoredLegislationItem {
  introducedDate?: string;
  congress?: number;
  number?: string;
  type?: string;
  title?: string;
  policyArea?: { name?: string };
  latestAction?: { actionDate?: string; text?: string };
  url?: string;
}

export async function fetchMembers(limit = 50): Promise<CongressMember[]> {
  try {
    const data = await callCongress<{ members?: CongressMember[] }>("members", { limit });
    return data.members ?? [];
  } catch (err) {
    console.error("fetchMembers error:", err);
    return [];
  }
}

// Full current Congress (~541 members) via the unitedstates/congress-legislators
// public dataset — free, no key, no rate limit. Cached in localStorage for 24h.
interface LegislatorsCurrentEntry {
  id?: { bioguide?: string };
  name?: { official_full?: string; first?: string; last?: string };
  terms?: Array<{
    type?: "sen" | "rep";
    state?: string;
    district?: number;
    party?: string;
    end?: string;
  }>;
}

export async function fetchAllMembers(): Promise<CongressMember[]> {
  const cacheKey = "members:all:v1";
  const cached = cacheGet<CongressMember[]>(cacheKey);
  if (cached && cached.length > 100) return cached;
  try {
    const r = await fetch(
      "https://unitedstates.github.io/congress-legislators/legislators-current.json",
    );
    if (!r.ok) throw new Error(`legislators ${r.status}`);
    const arr = (await r.json()) as LegislatorsCurrentEntry[];
    const members: CongressMember[] = arr
      .map((l) => {
        const term = l.terms?.[l.terms.length - 1];
        if (!term || !term.state || !term.type) return null;
        const bio = l.id?.bioguide;
        if (!bio) return null;
        const name =
          l.name?.official_full ||
          `${l.name?.first ?? ""} ${l.name?.last ?? ""}`.trim() ||
          "Unknown";
        const party =
          term.party === "Democrat"
            ? "Democratic"
            : term.party === "Republican"
              ? "Republican"
              : term.party ?? "Independent";
        const chamber = term.type === "sen" ? "Senate" : "House";
        return {
          bioguideId: bio,
          name,
          state: term.state.toUpperCase(),
          district: term.type === "rep" ? term.district : undefined,
          partyName: party,
          terms: { item: [{ chamber }] },
          depiction: {
            imageUrl: `https://unitedstates.github.io/images/congress/225x275/${bio}.jpg`,
          },
        } satisfies CongressMember;
      })
      .filter((m): m is NonNullable<typeof m> => m !== null);
    cacheSet(cacheKey, members);
    return members;
  } catch (err) {
    console.error("fetchAllMembers error:", err);
    return [];
  }
}

export async function fetchBills(limit = 20) {
  try {
    const data = await callCongress<{ bills?: unknown[] }>("bills", { limit });
    return data.bills ?? [];
  } catch (err) {
    console.error("fetchBills error:", err);
    return [];
  }
}

export async function fetchSponsoredLegislation(
  memberId: string,
  limit = 25,
): Promise<SponsoredLegislationItem[]> {
  try {
    // Amendments come back in the same list with no type/number/title; skip them.
    const data = await callCongress<{ sponsoredLegislation?: SponsoredLegislationItem[] }>(
      "sponsored-legislation",
      { memberId, limit: Math.max(75, limit * 3) },
    );
    return (data.sponsoredLegislation ?? []).filter((b) => b.type && b.number).slice(0, limit);
  } catch (err) {
    console.error("fetchSponsoredLegislation error:", err);
    return [];
  }
}

export async function fetchMemberDetail(
  memberId: string,
): Promise<CongressMemberDetail | null> {
  try {
    const data = await callCongress<{ member?: CongressMemberDetail }>("member-detail", {
      memberId,
    });
    return data.member ?? null;
  } catch (err) {
    console.error("fetchMemberDetail error:", err);
    return null;
  }
}

// Helpers
export function partyCode(partyName?: string): "D" | "R" | "I" {
  const p = (partyName ?? "").toLowerCase();
  if (p === "d" || p.includes("democrat")) return "D";
  if (p === "r" || p.includes("republican")) return "R";
  return "I";
}

export const PARTY_HEX: Record<"D" | "R" | "I", string> = {
  D: "hsl(var(--democrat))",
  R: "hsl(var(--republican))",
  I: "hsl(var(--accent))",
};

export function deriveChamber(member: Pick<CongressMember, "terms">): "Senate" | "House" {
  const items = member.terms?.item ?? [];
  const latest = items[items.length - 1];
  const ch = (latest?.chamber ?? "").toLowerCase();
  return ch.includes("senate") ? "Senate" : "House";
}

export function latestTermEndYear(member: Pick<CongressMember, "terms">): number | undefined {
  const items = member.terms?.item ?? [];
  const latest = items[items.length - 1];
  return latest?.endYear;
}


// ─────────────────────────────────────────────────────────────
// Bill summaries (Congress.gov) — plain-language description
// ─────────────────────────────────────────────────────────────
export interface BillSummary {
  versionCode?: string;
  actionDate?: string;
  actionDesc?: string;
  text?: string;
  updateDate?: string;
}

export async function fetchBillSummary(
  congress: number | string,
  billType: string,
  billNumber: number | string,
): Promise<string | null> {
  try {
    const data = await callCongress<{ summaries?: BillSummary[] }>("bill-summaries", {
      congress,
      billType,
      billNumber,
    });
    const first = (data.summaries ?? [])[0];
    if (!first?.text) return null;
    // Strip HTML tags for plain text rendering
    return first.text.replace(/<[^>]+>/g, "").trim();
  } catch (err) {
    console.error("fetchBillSummary error:", err, { congress, billType, billNumber });
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// Generic 24h localStorage cache
// ─────────────────────────────────────────────────────────────
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function cacheGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { value, expires } = JSON.parse(raw) as { value: T; expires: number };
    if (Date.now() > expires) {
      localStorage.removeItem(key);
      return null;
    }
    return value;
  } catch {
    return null;
  }
}

export function cacheSet<T>(key: string, value: T, ttlMs = ONE_DAY_MS): void {
  try {
    localStorage.setItem(key, JSON.stringify({ value, expires: Date.now() + ttlMs }));
  } catch {
    /* quota exceeded — ignore */
  }
}

// ─────────────────────────────────────────────────────────────
// Google Civic — Find My Representatives
// ─────────────────────────────────────────────────────────────
export interface CivicOfficial {
  name: string;
  party?: string;
  phones?: string[];
  urls?: string[];
  photoUrl?: string;
  channels?: { type: string; id: string }[];
  bioguideId?: string;
}
export interface CivicOffice {
  name: string;
  divisionId: string;
  levels?: string[];
  roles?: string[];
  officialIndices: number[];
}
export type LookupPrecision = "exact" | "coords" | "zip_single" | "split_zip";

export interface CivicResponse {
  offices?: CivicOffice[];
  officials?: CivicOfficial[];
  precision?: LookupPrecision;
  matchedAddress?: string;
  state?: string;
  district?: number | null;
  splitZip?: { districts: number[] };
  error?: string;
}

export interface RepGroup {
  federal: { office: CivicOffice; official: CivicOfficial }[];
  state: { office: CivicOffice; official: CivicOfficial }[];
  local: { office: CivicOffice; official: CivicOfficial }[];
}

export interface RepLookupResult {
  reps: RepGroup;
  precision?: LookupPrecision;
  matchedAddress?: string;
  state?: string;
  district?: number | null;
  splitZip?: { districts: number[] };
  error?: string;
}

function groupResponse(resp: CivicResponse): RepGroup {
  const out: RepGroup = { federal: [], state: [], local: [] };
  (resp.offices ?? []).forEach((office) => {
    const level = (office.levels ?? [])[0] ?? "";
    const bucket =
      level === "country" ? "federal" :
      level === "administrativeArea1" ? "state" : "local";
    office.officialIndices.forEach((i) => {
      const official = resp.officials?.[i];
      if (official) out[bucket].push({ office, official });
    });
  });
  return out;
}

async function invokeCivic(query: string): Promise<RepLookupResult> {
  const empty: RepGroup = { federal: [], state: [], local: [] };
  try {
    const { data, error } = await supabase.functions.invoke(`civic-api?${query}`, {
      method: "GET",
    });
    if (error) {
      const msg =
        (error as { context?: { error?: string }; message?: string }).context?.error ??
        (error as { message?: string }).message ??
        "Lookup failed";
      return { reps: empty, error: msg };
    }
    const resp = data as CivicResponse;
    if (resp.error) return { reps: empty, error: resp.error };
    return {
      reps: groupResponse(resp),
      precision: resp.precision,
      matchedAddress: resp.matchedAddress,
      state: resp.state,
      district: resp.district,
      splitZip: resp.splitZip,
    };
  } catch (err) {
    console.error("civic-api error:", err);
    return { reps: empty, error: (err as Error).message };
  }
}

export async function fetchRepresentativesByZip(zip: string): Promise<RepLookupResult> {
  return invokeCivic(`address=${encodeURIComponent(zip)}`);
}

export async function fetchRepresentativesByAddress(parts: {
  street: string;
  city?: string;
  state: string;
  zip: string;
}): Promise<RepLookupResult> {
  const p = new URLSearchParams({
    street: parts.street,
    state: parts.state.toUpperCase(),
    zip: parts.zip,
  });
  if (parts.city) p.set("city", parts.city);
  return invokeCivic(p.toString());
}

export async function fetchRepresentativesByCoords(
  lat: number,
  lon: number,
): Promise<RepLookupResult> {
  return invokeCivic(`lat=${lat}&lon=${lon}`);
}

// ─────────────────────────────────────────────────────────────
// Census ACS5 2023 demographics
// ─────────────────────────────────────────────────────────────
export interface DistrictDemographics {
  name?: string;
  medianHouseholdIncome?: number;
  populationBelowPoverty?: number;
  totalPopulation?: number;
}

export async function fetchDistrictDemographics(
  stateFips: string,
  district?: string | number,
): Promise<DistrictDemographics | null> {
  try {
    const params = new URLSearchParams({ state: stateFips });
    if (district !== undefined && district !== null && String(district).length > 0) {
      params.set("district", String(district));
    }
    const { data, error } = await supabase.functions.invoke(
      `census-api?${params.toString()}`,
      { method: "GET" },
    );
    if (error) throw error;
    // Census returns [headers, ...rows]
    const arr = data as unknown[][];
    if (!Array.isArray(arr) || arr.length < 2) return null;
    const [headers, row] = arr as [string[], (string | number)[]];
    const idx = (k: string) => headers.indexOf(k);
    const num = (v: unknown) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? n : undefined;
    };
    return {
      name: String(row[idx("NAME")] ?? ""),
      medianHouseholdIncome: num(row[idx("B19013_001E")]),
      populationBelowPoverty: num(row[idx("B17001_002E")]),
      totalPopulation: num(row[idx("B01003_001E")]),
    };
  } catch (err) {
    console.error("fetchDistrictDemographics error:", err, { stateFips, district });
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// LegiScan (24h cached)
// ─────────────────────────────────────────────────────────────
export interface LegiScanMasterBill {
  bill_id: number;
  number: string;
  title: string;
  status: number;
  status_date: string;
  url: string;
  change_hash: string;
  last_action: string;
  last_action_date: string;
}

export async function fetchLegiScanMasterList(state = "US"): Promise<LegiScanMasterBill[]> {
  const cacheKey = `legiscan:masterlist:${state}`;
  const cached = cacheGet<LegiScanMasterBill[]>(cacheKey);
  if (cached) return cached;
  try {
    const { data, error } = await supabase.functions.invoke(
      `legiscan-api?op=getMasterList&state=${encodeURIComponent(state)}`,
      { method: "GET" },
    );
    if (error) throw error;
    const ml = (data as { masterlist?: Record<string, LegiScanMasterBill> }).masterlist ?? {};
    const bills = Object.entries(ml)
      .filter(([k]) => k !== "session")
      .map(([, v]) => v);
    cacheSet(cacheKey, bills);
    return bills;
  } catch (err) {
    console.error("fetchLegiScanMasterList error:", err, { state });
    return [];
  }
}

export async function fetchRollCall(rollCallId: number | string): Promise<unknown | null> {
  const cacheKey = `legiscan:rollcall:${rollCallId}`;
  const cached = cacheGet<unknown>(cacheKey);
  if (cached) return cached;
  try {
    const { data, error } = await supabase.functions.invoke(
      `legiscan-api?op=getRollCall&id=${encodeURIComponent(String(rollCallId))}`,
      { method: "GET" },
    );
    if (error) throw error;
    const rc = (data as { roll_call?: unknown }).roll_call ?? null;
    if (rc) cacheSet(cacheKey, rc);
    return rc;
  } catch (err) {
    console.error("fetchRollCall error:", err, { rollCallId });
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// OpenFEC campaign finance
// ─────────────────────────────────────────────────────────────
export interface CandidateFinance {
  candidateId: string;
  cycle?: number;
  totalRaised?: number;
  totalSpent?: number;
  topCategory?: string;
}

export async function searchFecCandidate(
  name: string,
  state?: string,
  office?: "H" | "S",
): Promise<string | null> {
  try {
    const params = new URLSearchParams({ endpoint: "search", name });
    if (state) params.set("state", state);
    if (office) params.set("office", office);
    const { data, error } = await supabase.functions.invoke(
      `openfec-api?${params.toString()}`,
      { method: "GET" },
    );
    if (error) throw error;
    const results = (data as { results?: Array<{ candidate_id: string }> }).results ?? [];
    return results[0]?.candidate_id ?? null;
  } catch (err) {
    console.error("searchFecCandidate error:", err, { name, state, office });
    return null;
  }
}

export async function fetchCandidateFinance(
  candidateId: string,
): Promise<CandidateFinance | null> {
  try {
    const { data, error } = await supabase.functions.invoke(
      `openfec-api?endpoint=totals&candidateId=${encodeURIComponent(candidateId)}`,
      { method: "GET" },
    );
    if (error) throw error;
    const r = (data as { results?: Array<Record<string, unknown>> }).results ?? [];
    const top = r[0];
    if (!top) return null;
    const totals: Array<[string, number]> = [
      ["Individual contributions", Number(top.individual_contributions ?? 0)],
      ["PAC contributions", Number(top.other_political_committee_contributions ?? 0)],
      ["Party contributions", Number(top.political_party_committee_contributions ?? 0)],
      ["Candidate self-funding", Number(top.candidate_contribution ?? 0)],
    ];
    totals.sort((a, b) => b[1] - a[1]);
    return {
      candidateId,
      cycle: Number(top.cycle) || undefined,
      totalRaised: Number(top.receipts) || undefined,
      totalSpent: Number(top.disbursements) || undefined,
      topCategory: totals[0]?.[1] > 0 ? totals[0][0] : undefined,
    };
  } catch (err) {
    console.error("fetchCandidateFinance error:", err, { candidateId });
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// NewsAPI top political headlines
// ─────────────────────────────────────────────────────────────
export interface NewsArticle {
  title: string;
  description?: string;
  url: string;
  source?: { name?: string };
  publishedAt?: string;
  urlToImage?: string;
}

export async function fetchPoliticalNews(): Promise<NewsArticle[]> {
  try {
    const { data, error } = await supabase.functions.invoke(
      `news-api?country=us&category=politics&pageSize=20`,
      { method: "GET" },
    );
    if (error) throw error;
    return (data as { articles?: NewsArticle[] }).articles ?? [];
  } catch (err) {
    console.error("fetchPoliticalNews error:", err);
    return [];
  }
}

// ─────────────────────────────────────────────────────────────
// Recent votes for a member — Congress.gov primary, LegisCan fallback
// ─────────────────────────────────────────────────────────────
export interface VoteRecord {
  billNumber: string;
  billUrl?: string;
  congress?: number;
  voteDate: string;
  question: string;
  result: string;
  memberPosition: "Yea" | "Nay" | "Present" | "Not Voting" | string;
  source: "congress.gov" | "legiscan";
}

interface HouseVoteListItem {
  congress: number;
  legislationNumber?: string;
  legislationType?: string;
  legislationUrl?: string;
  result?: string;
  rollCallNumber: number;
  sessionNumber: number;
  startDate?: string;
  voteType?: string;
}

interface HouseVoteMembersResponse {
  houseRollCallVoteMemberVotes?: {
    results?: Array<{ bioguideID?: string; voteCast?: string }>;
  };
  senateRollCallVoteMemberVotes?: {
    results?: Array<{ bioguideID?: string; voteCast?: string }>;
  };
}

const CURRENT_CONGRESS = 119;

async function fetchVotesFromCongressGov(
  bioguideId: string,
  chamber: "House" | "Senate",
  limit: number,
): Promise<VoteRecord[]> {
  // Congress.gov only publishes House roll calls ("senate-vote" is an unknown
  // resource), so senators go straight to the LegiScan fallback.
  if (chamber !== "House") return [];
  const list = await callCongress<{ houseRollCallVotes?: HouseVoteListItem[] }>(
    "house-votes",
    { congress: CURRENT_CONGRESS, limit: 25 },
  );
  const votes = list.houseRollCallVotes ?? [];
  // Sort by date desc to ensure most recent
  votes.sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? ""));
  // Look up how the member voted on each roll call in parallel.
  const rows = await Promise.all(
    votes.map(async (v): Promise<VoteRecord | null> => {
      try {
        const members = await callCongress<HouseVoteMembersResponse>("house-vote-members", {
          congress: v.congress,
          session: v.sessionNumber,
          voteNumber: v.rollCallNumber,
        });
        const results = members.houseRollCallVoteMemberVotes?.results ?? [];
        const me = results.find(
          (r) => (r.bioguideID ?? "").toUpperCase() === bioguideId.toUpperCase(),
        );
        if (!me?.voteCast) return null;
        return {
          billNumber:
            v.legislationType && v.legislationNumber
              ? `${v.legislationType} ${v.legislationNumber}`
              : `Roll Call ${v.rollCallNumber}`,
          billUrl: v.legislationUrl,
          congress: v.congress,
          voteDate: (v.startDate ?? "").slice(0, 10),
          question: v.voteType ?? "Floor vote",
          result: v.result ?? "—",
          memberPosition: me.voteCast,
          source: "congress.gov",
        };
      } catch (err) {
        console.error("vote-members fetch error:", err);
        return null;
      }
    }),
  );
  return rows.filter((r): r is VoteRecord => r !== null).slice(0, limit);
}

interface LegiScanRollCall {
  roll_call_id: number;
  bill_id: number;
  date: string;
  desc: string;
  yea: number;
  nay: number;
  passed: number;
  votes?: Array<{ people_id: number; vote_text: string }>;
}

interface LegiScanPerson {
  people_id: number;
  name?: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  district?: string;
  party?: string;
}

async function fetchVotesFromLegiScan(
  memberName: string,
  state: string,
  chamber: "House" | "Senate",
  limit: number,
): Promise<VoteRecord[]> {
  try {
    // 1. Get current US Congress session list
    const sessionListRes = await supabase.functions.invoke(
      `legiscan-api?op=getSessionList&state=US`,
      { method: "GET" },
    );
    if (sessionListRes.error) throw sessionListRes.error;
    const sessions = (
      sessionListRes.data as { sessions?: Array<{ session_id: number; year_start: number; year_end: number }> }
    ).sessions ?? [];
    // LegiScan lists the next Congress as soon as bills are prefiled, before it
    // has any members or votes, so skip sessions that haven't started yet.
    const thisYear = new Date().getFullYear();
    const started = sessions.filter((s) => !s.year_start || s.year_start <= thisYear);
    if (started.length === 0) return [];
    const latestSession = started.sort((a, b) => b.year_end - a.year_end)[0];

    // 2. Get people in that session, find ours
    const peopleRes = await supabase.functions.invoke(
      `legiscan-api?op=getSessionPeople&sessionId=${latestSession.session_id}`,
      { method: "GET" },
    );
    if (peopleRes.error) throw peopleRes.error;
    const people = (peopleRes.data as { sessionpeople?: { people?: LegiScanPerson[] } })
      .sessionpeople?.people ?? [];
    // Drop suffixes so "Ted Budd Jr." / "John Doe III" match on the surname.
    const nameParts = memberName
      .replace(/,/g, " ")
      .split(/\s+/)
      .filter((w) => w && !/^(jr|sr|ii|iii|iv)\.?$/i.test(w));
    const lastName = (nameParts[nameParts.length - 1] ?? "").toLowerCase();
    const wantedRole = chamber === "Senate" ? "sen" : "rep";
    const person = people.find((p) => {
      const role = (p.role ?? "").toLowerCase();
      const name = (p.name ?? `${p.first_name ?? ""} ${p.last_name ?? ""}`).toLowerCase();
      return role.startsWith(wantedRole) && name.includes(lastName);
    });
    if (!person) return [];

    // 3. Take the most recently active bills, collect their roll calls in this
    //    member's chamber, and look up the member's vote on the newest ones.
    const bills = [...(await fetchLegiScanMasterList("US"))]
      .sort((a, b) => (b.last_action_date ?? "").localeCompare(a.last_action_date ?? ""))
      .slice(0, 80);
    const chamberCode = chamber === "Senate" ? "S" : "H";
    const rollCalls: Array<{ roll_call_id: number; date: string; bill: LegiScanMasterBill }> = [];
    for (let i = 0; i < bills.length; i += 10) {
      const batch = await Promise.all(
        bills.slice(i, i + 10).map(async (b) => {
          const billRes = await supabase.functions.invoke(
            `legiscan-api?op=getBill&id=${b.bill_id}`,
            { method: "GET" },
          );
          if (billRes.error) return [];
          const votes =
            (billRes.data as {
              bill?: { votes?: Array<{ roll_call_id: number; date?: string; chamber?: string }> };
            }).bill?.votes ?? [];
          return votes
            .filter((v) => v.chamber === chamberCode)
            .map((v) => ({ roll_call_id: v.roll_call_id, date: v.date ?? "", bill: b }));
        }),
      );
      rollCalls.push(...batch.flat());
    }
    rollCalls.sort((a, b) => b.date.localeCompare(a.date));

    const out: VoteRecord[] = [];
    const picked = rollCalls.slice(0, limit * 2);
    const rcData = await Promise.all(
      picked.map((rc) => fetchRollCall(rc.roll_call_id) as Promise<LegiScanRollCall | null>),
    );
    picked.forEach((rc, i) => {
      const data = rcData[i];
      if (out.length >= limit || !data?.votes) return;
      const myVote = data.votes.find((v) => v.people_id === person.people_id);
      if (!myVote) return;
      out.push({
        billNumber: rc.bill.number,
        billUrl: rc.bill.url,
        voteDate: data.date,
        question: data.desc,
        result: data.passed === 1 ? "Passed" : "Failed",
        memberPosition: myVote.vote_text,
        source: "legiscan",
      });
    });
    return out;
  } catch (err) {
    console.error("fetchVotesFromLegiScan error:", err);
    return [];
  }
}

export async function fetchRecentVotesForMember(
  bioguideId: string,
  chamber: "House" | "Senate",
  memberName: string,
  state: string,
  limit = 10,
): Promise<VoteRecord[]> {
  const cacheKey = `votes:${bioguideId}:v1`;
  const cached = cacheGet<VoteRecord[]>(cacheKey);
  if (cached && cached.length > 0) return cached;

  let votes: VoteRecord[] = [];
  try {
    votes = await fetchVotesFromCongressGov(bioguideId, chamber, limit);
  } catch (err) {
    console.error("Congress.gov votes failed:", err);
  }

  if (votes.length < 3) {
    console.info(`Falling back to LegisCan for ${bioguideId} (got ${votes.length} from Congress.gov)`);
    const fallback = await fetchVotesFromLegiScan(memberName, state, chamber, limit);
    if (fallback.length > votes.length) votes = fallback;
  }

  if (votes.length > 0) cacheSet(cacheKey, votes, 60 * 60 * 1000); // 1h
  return votes;
}

// ============================================================
// Federal Register API — live executive orders
// ============================================================

export interface ExecutiveOrder {
  documentNumber: string;
  executiveOrderNumber?: string;
  title: string;
  signingDate?: string;
  president?: string;
  htmlUrl?: string;
}

interface FRDocument {
  document_number: string;
  executive_order_number?: string | number | null;
  title: string;
  signing_date?: string;
  publication_date?: string;
  president?: { name?: string } | null;
  html_url?: string;
}

export async function fetchRecentExecutiveOrders(limit = 5): Promise<ExecutiveOrder[]> {
  const { data, error } = await supabase.functions.invoke(
    `federal-register-api?op=executive-orders`,
    { method: "GET" },
  );
  if (error) throw error;
  const results: FRDocument[] = (data as { results?: FRDocument[] })?.results ?? [];
  return results.slice(0, limit).map((d) => ({
    documentNumber: d.document_number,
    executiveOrderNumber: d.executive_order_number != null ? String(d.executive_order_number) : undefined,
    title: d.title,
    signingDate: d.signing_date ?? d.publication_date,
    president: d.president?.name ?? undefined,
    htmlUrl: d.html_url,
  }));
}
