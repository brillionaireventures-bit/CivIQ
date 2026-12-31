// Recent roll-call votes for members of Congress, and a real party-alignment
// score computed from them.
//
// House: Congress.gov roll calls (each one lists every member's vote and party).
// Senate: Congress.gov has no Senate votes, so we use LegiScan roll calls on the
// most recently active bills, with party from LegiScan's member list.
// Roll calls are loaded once per page load per chamber and shared by every
// profile, vote list and score on the page.
import { supabase } from "@/integrations/supabase/client";
import { smartFetch } from "@/lib/smartFetch";
import { TTL } from "@/lib/ttl";
import { congressAt } from "@/lib/bills";
import {
  cacheGet,
  cacheSet,
  fetchLegiScanMasterList,
  fetchRollCall,
  type LegiScanMasterBill,
  type VoteRecord,
} from "@/data/apiConfig";

const CURRENT_CONGRESS = congressAt(Date.now());
type Chamber = "House" | "Senate";

interface MemberVote {
  id: string; // bioguide id (House) or LegiScan people_id (LegiScan)
  party: string; // D / R / I
  vote: string; // Yea / Nay / Present / Not Voting
}

interface RollCall {
  billNumber: string;
  billTitle?: string;
  billUrl?: string;
  congress?: number;
  date: string;
  question: string;
  result: string;
  votes: MemberVote[];
  source: "congress.gov" | "legiscan";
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

function normVote(v: string | undefined): string {
  const s = (v ?? "").trim().toLowerCase();
  if (s === "yea" || s === "yes" || s === "aye") return "Yea";
  if (s === "nay" || s === "no") return "Nay";
  if (s.startsWith("present")) return "Present";
  return "Not Voting";
}

async function invoke<T>(path: string): Promise<T> {
  const { data, error } = await supabase.functions.invoke(path, { method: "GET" });
  if (error) throw error;
  return data as T;
}

// ─── House (Congress.gov) ──────────────────────────────────────────────────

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

let houseRollCalls: Promise<RollCall[]> | null = null;

/** "HR 3424" (Congress.gov) → "HB3424" (LegiScan). */
function toLegiScanNumber(billNumber: string): string | null {
  const m = /^([A-Z]+)\s*(\d+)$/i.exec(billNumber.trim());
  if (!m) return null;
  const map: Record<string, string> = {
    HR: "HB",
    HRES: "HR",
    HJRES: "HJR",
    HCONRES: "HCR",
    S: "SB",
    SRES: "SR",
    SJRES: "SJR",
    SCONRES: "SCR",
  };
  const prefix = map[m[1].toUpperCase()];
  return prefix ? `${prefix}${m[2]}` : null;
}

function loadHouseRollCalls(): Promise<RollCall[]> {
  if (!houseRollCalls) {
    houseRollCalls = (async () => {
      const list = await invoke<{ houseRollCallVotes?: HouseVoteListItem[] }>(
        `congress-api?endpoint=house-votes&congress=${CURRENT_CONGRESS}&limit=30`,
      );
      const items = [...(list.houseRollCallVotes ?? [])].sort((a, b) =>
        (b.startDate ?? "").localeCompare(a.startDate ?? ""),
      );
      const rows = await Promise.all(
        items.map(async (v): Promise<RollCall | null> => {
          try {
            const m = await invoke<{
              houseRollCallVoteMemberVotes?: {
                results?: Array<{ bioguideID?: string; voteCast?: string; voteParty?: string }>;
              };
            }>(
              `congress-api?endpoint=house-vote-members&congress=${v.congress}&session=${v.sessionNumber}&voteNumber=${v.rollCallNumber}`,
            );
            const results = m.houseRollCallVoteMemberVotes?.results ?? [];
            if (!results.length) return null;
            return {
              billNumber:
                v.legislationType && v.legislationNumber
                  ? `${v.legislationType} ${v.legislationNumber}`
                  : `Roll Call ${v.rollCallNumber}`,
              billUrl: v.legislationUrl,
              congress: v.congress,
              date: (v.startDate ?? "").slice(0, 10),
              question: v.voteType ?? "Floor vote",
              result: v.result ?? "—",
              votes: results.map((r) => ({
                id: (r.bioguideID ?? "").toUpperCase(),
                party: (r.voteParty ?? "").toUpperCase(),
                vote: normVote(r.voteCast),
              })),
              source: "congress.gov",
            };
          } catch (e) {
            console.warn("house roll call failed", v.rollCallNumber, e);
            return null;
          }
        }),
      );
      const out = rows.filter((r): r is RollCall => r !== null);
      // Congress.gov's vote list has no bill titles; borrow them from LegiScan's
      // bill list for this Congress (already cached for other features).
      try {
        const titles = new Map(
          (await fetchLegiScanMasterList("US")).map((b) => [b.number.toUpperCase(), b.title]),
        );
        for (const rc of out) {
          const key = toLegiScanNumber(rc.billNumber);
          if (key && titles.has(key)) rc.billTitle = titles.get(key);
        }
      } catch {
        /* titles are optional */
      }
      return out;
    })().catch((e) => {
      houseRollCalls = null;
      throw e;
    });
  }
  return houseRollCalls;
}

// ─── LegiScan (Senate, and House fallback) ─────────────────────────────────

interface LegiScanData {
  people: LegiScanPerson[];
  rollCalls: RollCall[];
}

const legiScanCache = new Map<Chamber, Promise<LegiScanData>>();

async function currentLegiScanSession(): Promise<number | null> {
  const res = await invoke<{ sessions?: Array<{ session_id: number; year_start: number; year_end: number }> }>(
    `legiscan-api?op=getSessionList&state=US`,
  );
  // LegiScan lists the next Congress once bills are prefiled, before it has
  // members or votes, so skip sessions that haven't started.
  const thisYear = new Date().getFullYear();
  const started = (res.sessions ?? []).filter((s) => !s.year_start || s.year_start <= thisYear);
  started.sort((a, b) => b.year_end - a.year_end);
  return started[0]?.session_id ?? null;
}

function loadLegiScan(chamber: Chamber): Promise<LegiScanData> {
  let p = legiScanCache.get(chamber);
  if (!p) {
    p = (async () => {
      const sessionId = await currentLegiScanSession();
      if (!sessionId) return { people: [], rollCalls: [] };
      const peopleRes = await invoke<{ sessionpeople?: { people?: LegiScanPerson[] } }>(
        `legiscan-api?op=getSessionPeople&sessionId=${sessionId}`,
      );
      const people = peopleRes.sessionpeople?.people ?? [];
      const partyOf = new Map(people.map((x) => [x.people_id, (x.party ?? "").toUpperCase()]));

      // Most recently active bills → their roll calls in this chamber.
      const bills = [...(await fetchLegiScanMasterList("US"))]
        .sort((a, b) => (b.last_action_date ?? "").localeCompare(a.last_action_date ?? ""))
        .slice(0, 80);
      const code = chamber === "Senate" ? "S" : "H";
      const refs: Array<{ id: number; date: string; bill: LegiScanMasterBill }> = [];
      for (let i = 0; i < bills.length; i += 10) {
        const batch = await Promise.all(
          bills.slice(i, i + 10).map(async (b) => {
            try {
              const r = await invoke<{
                bill?: { votes?: Array<{ roll_call_id: number; date?: string; chamber?: string }> };
              }>(`legiscan-api?op=getBill&id=${b.bill_id}`);
              return (r.bill?.votes ?? [])
                .filter((v) => v.chamber === code)
                .map((v) => ({ id: v.roll_call_id, date: v.date ?? "", bill: b }));
            } catch {
              return [];
            }
          }),
        );
        refs.push(...batch.flat());
      }
      refs.sort((a, b) => b.date.localeCompare(a.date));
      const picked = refs.slice(0, 30);
      const data = await Promise.all(
        picked.map(
          (r) =>
            fetchRollCall(r.id) as Promise<{
              date: string;
              desc: string;
              passed: number;
              votes?: Array<{ people_id: number; vote_text: string }>;
            } | null>,
        ),
      );
      const rollCalls: RollCall[] = [];
      picked.forEach((r, i) => {
        const d = data[i];
        if (!d?.votes?.length) return;
        rollCalls.push({
          billNumber: r.bill.number,
          billTitle: r.bill.title,
          billUrl: r.bill.url,
          congress: CURRENT_CONGRESS,
          date: d.date,
          question: d.desc,
          result: d.passed === 1 ? "Passed" : "Failed",
          votes: d.votes.map((v) => ({
            id: String(v.people_id),
            party: partyOf.get(v.people_id) ?? "",
            vote: normVote(v.vote_text),
          })),
          source: "legiscan",
        });
      });
      return { people, rollCalls };
    })().catch((e) => {
      legiScanCache.delete(chamber);
      throw e;
    });
    legiScanCache.set(chamber, p);
  }
  return p;
}

function findLegiScanPerson(people: LegiScanPerson[], name: string, state: string, chamber: Chamber) {
  // Drop suffixes so "Ted Budd Jr." / "John Doe III" match on the surname.
  const parts = name
    .replace(/,/g, " ")
    .split(/\s+/)
    .filter((w) => w && !/^(jr|sr|ii|iii|iv)\.?$/i.test(w));
  const last = (parts[parts.length - 1] ?? "").toLowerCase();
  const role = chamber === "Senate" ? "sen" : "rep";
  const matches = people.filter((p) => {
    const n = (p.name ?? `${p.first_name ?? ""} ${p.last_name ?? ""}`).toLowerCase();
    return (p.role ?? "").toLowerCase().startsWith(role) && n.includes(last);
  });
  if (matches.length <= 1) return matches[0] ?? null;
  return matches.find((p) => (p.district ?? "").toUpperCase().includes(state.toUpperCase())) ?? matches[0];
}

// ─── Per-member view ───────────────────────────────────────────────────────

interface MemberRollCalls {
  rollCalls: RollCall[];
  memberId: string;
  party: string;
}

async function memberRollCalls(
  bioguideId: string,
  chamber: Chamber,
  name: string,
  state: string,
): Promise<MemberRollCalls | null> {
  if (chamber === "House") {
    try {
      const rcs = await loadHouseRollCalls();
      const id = bioguideId.toUpperCase();
      const mine = rcs.filter((rc) => rc.votes.some((v) => v.id === id));
      if (mine.length >= 3) {
        const party = mine[0].votes.find((v) => v.id === id)?.party ?? "";
        return { rollCalls: mine, memberId: id, party };
      }
    } catch (e) {
      console.warn("House roll calls failed, trying LegiScan", e);
    }
  }
  try {
    const { people, rollCalls } = await loadLegiScan(chamber);
    const person = findLegiScanPerson(people, name, state, chamber);
    if (!person) return null;
    const id = String(person.people_id);
    return {
      rollCalls: rollCalls.filter((rc) => rc.votes.some((v) => v.id === id)),
      memberId: id,
      party: (person.party ?? "").toUpperCase(),
    };
  } catch (e) {
    console.warn("LegiScan roll calls failed", e);
    return null;
  }
}

/** The member's most recent floor votes, newest first. */
export async function fetchRecentVotesForMember(
  bioguideId: string,
  chamber: Chamber,
  memberName: string,
  state: string,
  limit = 10,
): Promise<VoteRecord[]> {
  const cacheKey = `votes:${bioguideId}:v2`;
  const cached = cacheGet<VoteRecord[]>(cacheKey);
  if (cached && cached.length > 0) return cached.slice(0, limit);

  const m = await memberRollCalls(bioguideId, chamber, memberName, state);
  const votes: VoteRecord[] = (m?.rollCalls ?? []).map((rc) => ({
    billNumber: rc.billNumber,
    billTitle: rc.billTitle,
    billUrl: rc.billUrl,
    congress: rc.congress,
    voteDate: rc.date,
    question: rc.question,
    result: rc.result,
    memberPosition: rc.votes.find((v) => v.id === m!.memberId)?.vote ?? "Not Voting",
    source: rc.source,
  }));
  if (votes.length > 0) cacheSet(cacheKey, votes, 60 * 60 * 1000); // 1h
  return votes.slice(0, limit);
}

export interface PartyAlignment {
  /** Roll calls where the member voted Yea or Nay and their party had a clear majority. */
  counted: number;
  withParty: number;
  /** Of the votes where the two parties split, how often the member sided with the other party. */
  splitVotes: number;
  crossedOver: number;
  /** Votes where the two parties' majorities agreed and the member voted with both. */
  consensus: number;
  missed: number;
  total: number;
  party: string;
  source: "congress.gov" | "legiscan";
}

function majority(votes: MemberVote[], party: string): "Yea" | "Nay" | null {
  let y = 0;
  let n = 0;
  for (const v of votes) {
    if (v.party !== party) continue;
    if (v.vote === "Yea") y++;
    else if (v.vote === "Nay") n++;
  }
  if (y === n) return null;
  return y > n ? "Yea" : "Nay";
}

/** How often the member votes with their party, computed from real roll calls. */
export async function fetchPartyAlignment(
  bioguideId: string,
  chamber: Chamber,
  memberName: string,
  state: string,
): Promise<PartyAlignment | null> {
  try {
    return await smartFetch<PartyAlignment>(
      `alignment:v1:${bioguideId}`,
      async () => {
        const m = await memberRollCalls(bioguideId, chamber, memberName, state);
        if (!m || m.rollCalls.length === 0) throw new Error("no roll calls");
        // Independents in Congress caucus with Democrats.
        const own = m.party === "R" ? "R" : "D";
        const other = own === "D" ? "R" : "D";
        const a: PartyAlignment = {
          counted: 0,
          withParty: 0,
          splitVotes: 0,
          crossedOver: 0,
          consensus: 0,
          missed: 0,
          total: m.rollCalls.length,
          party: m.party,
          source: m.rollCalls[0].source,
        };
        for (const rc of m.rollCalls) {
          const mine = rc.votes.find((v) => v.id === m.memberId)?.vote;
          if (mine !== "Yea" && mine !== "Nay") {
            a.missed++;
            continue;
          }
          const ownMaj = majority(rc.votes, own);
          const otherMaj = majority(rc.votes, other);
          if (ownMaj) {
            a.counted++;
            if (mine === ownMaj) a.withParty++;
          }
          if (ownMaj && otherMaj && ownMaj !== otherMaj) {
            a.splitVotes++;
            if (mine === otherMaj) a.crossedOver++;
          } else if (ownMaj && otherMaj && mine === ownMaj) {
            a.consensus++;
          }
        }
        if (a.counted === 0) throw new Error("no countable votes");
        return a;
      },
      TTL.VOTE_RECORDS,
    );
  } catch (e) {
    console.warn("fetchPartyAlignment failed", bioguideId, e);
    return null;
  }
}
