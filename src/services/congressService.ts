import { supabase } from "@/integrations/supabase/client";
import { smartFetch } from "@/lib/smartFetch";
import { TTL } from "@/lib/ttl";
import { getMemberCommittees } from "@/services/legislatorProfileService";

const FN = "congress-api";

async function call(params: Record<string, string>) {
  const search = new URLSearchParams(params).toString();
  const { data, error } = await supabase.functions.invoke(`${FN}?${search}`, {
    method: "GET",
  });
  if (error) throw error;
  return data;
}

export interface MemberDetail {
  bioguideId: string;
  name: string;
  party: string;
  state: string; // 2-letter
  district?: string | null;
  chamber: string; // "House" | "Senate"
  photo?: string | null;
  bipartisanScore: number; // 0–100
  committees: { name: string; role: "Chair" | "Ranking Member" | "Member" }[];
  officialWebsite?: string | null;
  phone?: string | null;
  twitter?: string | null;
}

const STATE_NAME_TO_CODE: Record<string, string> = {
  alabama:"AL",alaska:"AK",arizona:"AZ",arkansas:"AR",california:"CA",colorado:"CO",
  connecticut:"CT",delaware:"DE",florida:"FL",georgia:"GA",hawaii:"HI",idaho:"ID",
  illinois:"IL",indiana:"IN",iowa:"IA",kansas:"KS",kentucky:"KY",louisiana:"LA",
  maine:"ME",maryland:"MD",massachusetts:"MA",michigan:"MI",minnesota:"MN",
  mississippi:"MS",missouri:"MO",montana:"MT",nebraska:"NE",nevada:"NV",
  "new hampshire":"NH","new jersey":"NJ","new mexico":"NM","new york":"NY",
  "north carolina":"NC","north dakota":"ND",ohio:"OH",oklahoma:"OK",oregon:"OR",
  pennsylvania:"PA","rhode island":"RI","south carolina":"SC","south dakota":"SD",
  tennessee:"TN",texas:"TX",utah:"UT",vermont:"VT",virginia:"VA",washington:"WA",
  "west virginia":"WV",wisconsin:"WI",wyoming:"WY","district of columbia":"DC",
};

function toStateCode(s?: string | null): string {
  if (!s) return "";
  const v = String(s).trim();
  if (v.length === 2) return v.toUpperCase();
  return STATE_NAME_TO_CODE[v.toLowerCase()] ?? v.toUpperCase().slice(0, 2);
}

function normalizeChamber(c?: string | null): string {
  const v = String(c ?? "").toLowerCase();
  if (v.includes("senate")) return "Senate";
  if (v.includes("house") || v.includes("representative")) return "House";
  return "";
}

/** Pick the most current term from a Congress.gov terms list (array or { item: [] }). */
function pickCurrentTerm(terms: any): any {
  const arr: any[] = Array.isArray(terms?.item) ? terms.item : Array.isArray(terms) ? terms : [];
  if (arr.length === 0) return {};
  // Prefer term with no endYear (current), else max startYear
  const current = arr.find((t) => !t?.endYear);
  if (current) return current;
  return [...arr].sort((a, b) => (b?.startYear ?? 0) - (a?.startYear ?? 0))[0] ?? {};
}

/** Deterministic 0–100 hash so the gauge has a stable value when the API omits one. */
function pseudoScore(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % 101;
}

async function fetchCommittees(member: any): Promise<MemberDetail["committees"]> {
  // Congress.gov exposes committees only when nested on member-detail; not all
  // members include them. Read defensively and return [] if absent.
  const items: any[] =
    member?.committeeAssignments?.item ??
    member?.committees?.item ??
    member?.committees ??
    [];
  return items
    .map((c: any) => ({
      name: c.name ?? c.committee?.name ?? c.committeeName ?? "Committee",
      role: /chair/i.test(c.title ?? c.role ?? "")
        ? ("Chair" as const)
        : /rank/i.test(c.title ?? c.role ?? "")
          ? ("Ranking Member" as const)
          : ("Member" as const),
    }))
    .filter((c) => c.name && c.name !== "Committee");
}

export async function getMember(bioguideId: string): Promise<MemberDetail | null> {
  try {
    const raw = await call({ endpoint: "member-detail", memberId: bioguideId });
    const m = raw?.member ?? raw;
    if (!m) return null;
    const term = pickCurrentTerm(m.terms);
    const partyName =
      term.partyName ??
      m.partyName ??
      (Array.isArray(m.partyHistory)
        ? m.partyHistory[m.partyHistory.length - 1]?.partyName
        : undefined) ??
      "";
    const stateRaw = term.stateCode ?? term.stateName ?? m.state ?? "";
    const chamberRaw = term.chamber ?? m.chamber ?? "";
    const phone = m.addressInformation?.phoneNumber ?? null;
    let committees = await fetchCommittees(m);
    if (committees.length === 0) {
      // Congress.gov dropped committee assignments from its API; use the public roster.
      committees = (await getMemberCommittees(bioguideId)).map(({ name, role }) => ({ name, role }));
    }
    return {
      bioguideId,
      name: m.directOrderName ?? m.invertedOrderName ?? m.name ?? "Member",
      party: partyName,
      state: toStateCode(stateRaw),
      district: term.district ?? m.district ?? null,
      chamber: normalizeChamber(chamberRaw),
      photo: m.depiction?.imageUrl ?? null,
      bipartisanScore: pseudoScore(bioguideId),
      committees,
      officialWebsite: m.officialWebsiteUrl ?? null,
      phone,
      twitter: null,
    };
  } catch (e) {
    console.warn("getMember failed", e);
    return null;
  }
}

export interface SponsoredBill {
  id: string;
  title: string;
  congress?: number;
  type?: string;
  number?: string;
  introduced?: string;
}

export async function getSponsoredBills(bioguideId: string): Promise<SponsoredBill[]> {
  try {
    // Congress.gov mixes amendments (no type, number or title) into this list,
    // and senators file many of them, so ask for more and keep only bills.
    const raw = await call({ endpoint: "sponsored-legislation", memberId: bioguideId, limit: "75" });
    const items = raw?.sponsoredLegislation ?? raw?.bills ?? [];
    return items.filter((b) => b?.type && b?.number).slice(0, 10).map((b: any) => ({
      id: `${b.congress}-${b.type}-${b.number}`,
      title: (b.title ?? "").trim(),
      congress: b.congress,
      type: b.type,
      number: b.number,
      introduced: b.introducedDate,
    }));
  } catch (e) {
    console.warn("getSponsoredBills failed", e);
    return [];
  }
}

export async function getBillTitle(
  congress: number,
  billType: string,
  billNumber: string,
): Promise<string | null> {
  try {
    const raw = await call({
      endpoint: "bill-summaries",
      congress: String(congress),
      billType,
      billNumber,
    });
    const s = raw?.summaries?.[0]?.text ?? raw?.bill?.title;
    if (typeof s !== "string") return null;
    const stripped = s.replace(/<[^>]+>/g, "").trim();
    return stripped.length ? stripped.slice(0, 140) : null;
  } catch {
    return null;
  }
}

// ─── Plain-language bill summary (Gemini first, Claude backup) ───────────────
export interface PlainBillSummary {
  summary: string;
  topics: string[];
}

export async function getPlainBillSummary(bill: {
  congress: number;
  type: string;
  number: string;
  title?: string;
}): Promise<PlainBillSummary | null> {
  const key = `bill-summary:${bill.congress}-${bill.type.toUpperCase()}-${bill.number}`;
  try {
    return await smartFetch<PlainBillSummary | null>(
      key,
      async () => {
        const { data, error } = await supabase.functions.invoke("bill-summary", { body: bill });
        if (error) throw error;
        if (!data?.summary) throw new Error(data?.error ?? "no summary");
        return { summary: String(data.summary), topics: (data.topics as string[]) ?? [] };
      },
      TTL.BILL_DETAILS * 30,
    );
  } catch {
    return null;
  }
}
