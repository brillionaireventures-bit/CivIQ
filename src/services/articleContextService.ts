// The bill behind a news story, how the reader's members of Congress voted on it,
// and a short quiz from those votes. Members are matched here, on the device: the
// saved ZIP is only ever sent to the representative lookup My Reps already uses.
import { supabase } from "@/integrations/supabase/client";
import { fetchRepresentativesByZip, partyCode, type RepLookupResult } from "@/data/apiConfig";
import { smartFetch } from "@/lib/smartFetch";
import { TTL } from "@/lib/ttl";

export interface VotingMember {
  name: string;
  last: string;
  party: string;
  state: string;
  /** 0 for senators and at-large districts. */
  district: number;
  bioguide: string | null;
  vote: string;
}

export interface BillRollCall {
  chamber: "House" | "Senate";
  date: string;
  question: string;
  yea: number;
  nay: number;
  passed: boolean;
  members: VotingMember[];
}

export interface ArticleBill {
  number: string;
  name: string | null;
  congress: number;
  status: number;
  statusDate: string | null;
  url: string;
}

export interface ArticleContext {
  bill: ArticleBill | null;
  rollCalls?: BillRollCall[];
}

export const getArticleContext = (key: string): Promise<ArticleContext> =>
  smartFetch(
    `article-context:v1:${key}`,
    async () => {
      const { data, error } = await supabase.functions.invoke(`article-context?key=${key}`, { method: "GET" });
      if (error) throw error;
      return data as ArticleContext;
    },
    TTL.ARTICLE_CONTEXT,
  );

const STATUS: Record<number, string> = {
  1: "Introduced",
  2: "Passed one chamber",
  3: "Passed both chambers",
  4: "Became law",
  5: "Vetoed",
  6: "Failed",
};
export const billStatus = (b: ArticleBill): string | null => STATUS[b.status] ?? null;

// ─── The reader's representatives ──────────────────────────────────────────

const ZIP_KEY = "civiq:my-reps-zip"; // shared with My Reps

export function savedZip(): string | null {
  try {
    const zip = localStorage.getItem(ZIP_KEY);
    return zip && /^\d{5}$/.test(zip) ? zip : null;
  } catch {
    return null;
  }
}

export function saveZip(zip: string): void {
  try {
    localStorage.setItem(ZIP_KEY, zip);
  } catch {
    /* private browsing: used for this visit only */
  }
}

export interface MyRep {
  name: string;
  chamber: "House" | "Senate";
  state: string;
  district: number;
  bioguide: string | null;
}

export interface MyReps {
  reps: MyRep[];
  /** The ZIP covers several districts, so the House member isn't known. */
  splitZip: boolean;
}

export function toMyReps(result: RepLookupResult): MyReps {
  const splitZip = (result.splitZip?.districts.length ?? 0) > 1;
  const reps = result.reps.federal.flatMap(({ office, official }): MyRep[] => {
    const m = /\/state:([a-z]{2})(?:\/cd:(\d+))?$/.exec(office.divisionId);
    if (!m) return [];
    const chamber = m[2] === undefined ? "Senate" : "House";
    if (chamber === "House" && splitZip) return [];
    return [{
      name: official.name,
      chamber,
      state: m[1].toUpperCase(),
      district: Number(m[2] ?? 0),
      bioguide: official.bioguideId ?? null,
    }];
  });
  return { reps, splitZip };
}

export async function getMyReps(zip: string): Promise<MyReps> {
  const result = await fetchRepresentativesByZip(zip);
  if (result.error) throw new Error(result.error);
  return toMyReps(result);
}

const plain = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, " ").trim();

/** This member's own vote, or null unless exactly one voter is certainly them. */
export function findVote(rep: MyRep, rollCall: BillRollCall): VotingMember | null {
  if (rep.chamber !== rollCall.chamber) return null;
  const found = rollCall.members.filter((m) => {
    if (m.state !== rep.state) return false;
    if (rep.bioguide && m.bioguide) return m.bioguide === rep.bioguide;
    if (rep.chamber === "House" && m.district !== rep.district) return false;
    return !!plain(m.last) && ` ${plain(rep.name)} `.includes(` ${plain(m.last)} `);
  });
  return found.length === 1 ? found[0] : null;
}

// ─── Quiz This Vote ────────────────────────────────────────────────────────

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });

const isYea = (v: string) => /^(yea|yes|aye)$/i.test(v.trim());

/** Questions made only from the roll calls' own numbers. Nothing is written by AI. */
export function quizFor(rollCalls: BillRollCall[]): QuizQuestion[] {
  return rollCalls.flatMap((rc) => {
    const when = `the ${rc.chamber} vote on ${longDate(rc.date)}`;
    const total = rc.yea + rc.nay;
    if (!total) return [];
    const out: QuizQuestion[] = [];

    // Wrong answers are far enough away not to be confused with the count.
    const gap = Math.max(4, Math.round(total * 0.12));
    const counts = [rc.yea, rc.yea - gap, rc.yea + gap, rc.yea - 2 * gap, rc.yea + 2 * gap]
      .filter((n) => n >= 0 && n <= total)
      .slice(0, 3)
      .sort((a, b) => a - b);
    if (counts.length === 3) {
      out.push({
        question: `How many members voted yes in ${when}?`,
        options: counts.map(String),
        answer: counts.indexOf(rc.yea),
        explanation: `The vote was ${rc.yea} to ${rc.nay}.`,
      });
    }

    const yeas = (party: "D" | "R") => rc.members.filter((m) => partyCode(m.party) === party && isYea(m.vote)).length;
    const [d, r] = [yeas("D"), yeas("R")];
    // Skipped when members are missing from the list, since the party counts would be off.
    if (rc.members.filter((m) => isYea(m.vote)).length === rc.yea) {
      out.push({
        question: `Which party gave more yes votes in ${when}?`,
        options: ["Democrats", "Republicans", "The same number from each"],
        answer: d === r ? 2 : d > r ? 0 : 1,
        explanation: `${d} Democrats and ${r} Republicans voted yes.`,
      });
    }
    return out;
  });
}
