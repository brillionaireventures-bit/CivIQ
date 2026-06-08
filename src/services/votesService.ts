import { supabase } from "@/integrations/supabase/client";

export interface LiveFloorVote {
  id: string;
  billId: string; // synthetic id: bill_number or row id
  billNumber: string | null;
  billTitle: string | null;
  billSummary: string | null;
  category: string | null;
  congress: number | null;
  voteDate: string | null;
  position: string | null; // Yea / Nay / Present / Not Voting
  yeaCount: number | null;
  nayCount: number | null;
  result: string | null;
}

/** Fetch recent floor votes for a member from votes_live (public table). */
export async function getRepFloorVotes(
  bioguideId: string,
  limit = 25,
): Promise<LiveFloorVote[]> {
  const { data, error } = await supabase
    .from("votes_live")
    .select(
      "id, bill_number, bill_title, bill_summary, category, congress, vote_date, rep_vote, yea_count, nay_count, result",
    )
    .eq("bioguide_id", bioguideId)
    .order("vote_date", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) {
    console.warn("getRepFloorVotes failed", error);
    return [];
  }
  return (data ?? []).map((r) => ({
    id: r.id as string,
    billId: (r.bill_number ?? r.id) as string,
    billNumber: r.bill_number,
    billTitle: r.bill_title,
    billSummary: r.bill_summary,
    category: r.category,
    congress: r.congress,
    voteDate: r.vote_date,
    position: r.rep_vote,
    yeaCount: r.yea_count,
    nayCount: r.nay_count,
    result: r.result,
  }));
}
