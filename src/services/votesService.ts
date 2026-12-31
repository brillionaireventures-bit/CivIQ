import { supabase } from "@/integrations/supabase/client";
import type { VoteRecord } from "@/data/apiConfig";
import { fetchRecentVotesForMember } from "@/services/rollCallService";
import { getMember } from "@/services/congressService";
import { billThreadId } from "@/lib/bills";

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
  if (error) console.warn("getRepFloorVotes (votes_live) failed", error);
  // votes_live has no per-member rows yet (its loader stores party totals only),
  // so fall back to looking the member's votes up live.
  if (error || !data?.length) return getLiveMemberVotes(bioguideId, limit);
  return data.map((r) => ({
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

function fromVoteRecord(v: VoteRecord, i: number): LiveFloorVote {
  const billNumber = /^roll call/i.test(v.billNumber) ? null : v.billNumber.replace(/\s+/g, "");
  return {
    id: `${v.source}-${v.voteDate}-${v.billNumber}-${i}`,
    billId: billNumber ? billThreadId(billNumber, v.congress, v.source) : v.billNumber,
    billNumber,
    // House vote types ("Yea-and-Nay", "Recorded Vote") aren't useful as titles;
    // LegiScan's descriptions ("On Passage of the Bill") are.
    billTitle: v.billTitle || (v.source === "legiscan" ? v.question : null) || null,
    billSummary: null,
    category: v.billTitle && v.source === "legiscan" ? v.question : null,
    congress: v.congress ?? null,
    voteDate: v.voteDate || null,
    position: v.memberPosition,
    yeaCount: null,
    nayCount: null,
    result: v.result || null,
  };
}

async function getLiveMemberVotes(bioguideId: string, limit: number): Promise<LiveFloorVote[]> {
  const m = await getMember(bioguideId);
  if (!m) return [];
  const chamber = m.chamber === "Senate" ? "Senate" : "House";
  const votes = await fetchRecentVotesForMember(bioguideId, chamber, m.name, m.state, Math.min(limit, 30));
  return votes.map(fromVoteRecord);
}
