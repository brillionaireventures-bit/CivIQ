import { supabase } from "@/integrations/supabase/client";

const FN = "openfec-api";

async function call(params: Record<string, string>) {
  const search = new URLSearchParams(params).toString();
  const { data, error } = await supabase.functions.invoke(`${FN}?${search}`, {
    method: "GET",
  });
  if (error) throw error;
  return data;
}

export interface CampaignTotals {
  candidateId: string;
  receipts: number;
  disbursements: number;
  topCategory: string;
}

export async function searchCandidate(
  name: string,
  state?: string,
  office?: "H" | "S",
): Promise<string | null> {
  try {
    const params: Record<string, string> = { endpoint: "search", name };
    if (state) params.state = state;
    if (office) params.office = office;
    const raw = await call(params);
    const r = raw?.results?.[0];
    return r?.candidate_id ?? null;
  } catch {
    return null;
  }
}

export async function getTotals(candidateId: string): Promise<CampaignTotals | null> {
  try {
    const raw = await call({ endpoint: "totals", candidateId });
    const t = raw?.results?.[0];
    if (!t) return null;
    return {
      candidateId,
      receipts: Number(t.receipts ?? 0),
      disbursements: Number(t.disbursements ?? 0),
      topCategory: t.individual_contributions
        ? "Individual contributions"
        : t.other_political_committee_contributions
          ? "PACs"
          : "Other",
    };
  } catch {
    return null;
  }
}

export async function getCampaignFinance(
  name: string,
  state?: string,
  office?: "H" | "S",
): Promise<CampaignTotals | null> {
  const id = await searchCandidate(name, state, office);
  if (!id) return null;
  return getTotals(id);
}
