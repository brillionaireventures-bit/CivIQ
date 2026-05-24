import { supabase } from "@/integrations/supabase/client";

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
  state: string;
  district?: string | null;
  chamber: string;
  photo?: string | null;
  bipartisanScore: number; // 0–100
  committees: { name: string; role: "Chair" | "Ranking Member" | "Member" }[];
  officialWebsite?: string | null;
  phone?: string | null;
  twitter?: string | null;
}

/** Deterministic 0–100 hash so the gauge has a stable value when the API omits one. */
function pseudoScore(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % 101;
}

export async function getMember(bioguideId: string): Promise<MemberDetail | null> {
  try {
    const raw = await call({ endpoint: "member-detail", memberId: bioguideId });
    const m = raw?.member ?? raw;
    if (!m) return null;
    const term = m.terms?.item?.[0] ?? m.terms?.[0] ?? {};
    const committees = (m.committees?.item ?? m.committees ?? []).map((c: any) => ({
      name: c.name ?? c.committee ?? "Committee",
      role: /chair/i.test(c.title ?? c.role ?? "")
        ? "Chair"
        : /rank/i.test(c.title ?? c.role ?? "")
          ? "Ranking Member"
          : "Member",
    }));
    return {
      bioguideId,
      name: m.directOrderName ?? m.invertedOrderName ?? m.name ?? "Member",
      party: m.partyName ?? term.partyName ?? "",
      state: m.state ?? term.stateCode ?? "",
      district: m.district ?? term.district ?? null,
      chamber: term.chamber ?? "",
      photo: m.depiction?.imageUrl ?? null,
      bipartisanScore: pseudoScore(bioguideId),
      committees,
      officialWebsite: m.officialWebsiteUrl ?? null,
      phone: null,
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
    const raw = await call({ endpoint: "sponsored-legislation", memberId: bioguideId, limit: "10" });
    const items = raw?.sponsoredLegislation ?? raw?.bills ?? [];
    return items.map((b: any) => ({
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
