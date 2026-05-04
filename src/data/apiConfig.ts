// Frontend config for the Congress API.
// The api.data.gov key lives in the backend (Lovable Cloud secret: API_DATA_GOV_KEY)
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
  endpoint: Endpoint,
  opts: InvokeOptions = {},
): Promise<T> {
  const params = new URLSearchParams({ endpoint });
  if (opts.memberId) params.set("memberId", opts.memberId);
  if (opts.limit) params.set("limit", String(opts.limit));
  if (opts.congress) params.set("congress", String(opts.congress));
  if (opts.billType) params.set("billType", String(opts.billType));
  if (opts.billNumber) params.set("billNumber", String(opts.billNumber));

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
    const data = await callCongress<{ sponsoredLegislation?: SponsoredLegislationItem[] }>(
      "sponsored-legislation",
      { memberId, limit },
    );
    return data.sponsoredLegislation ?? [];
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
  if (p.startsWith("democrat")) return "D";
  if (p.startsWith("republican")) return "R";
  return "I";
}

export const PARTY_HEX: Record<"D" | "R" | "I", string> = {
  D: "#1D6FE8",
  R: "#E84040",
  I: "#F0A500",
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

