// "Why this matters to you", under a news story: the bill the story is about, and
// how each member of Congress voted on it. Answers { bill: null } unless the match
// is certain (see _shared/billMatch.ts). Takes only the story's key: the app works
// out on the device which members are the reader's, so no ZIP is sent here.
import { corsHeaders, json } from "../_shared/cors.ts";
import { getSecret } from "../_shared/env.ts";
import { readCache, serviceClient, TTL, writeCache } from "../_shared/cache.ts";
import { congressAt } from "../_shared/congress.ts";
import { billLabel, type BillRow, decidingVotes, matchBill, mayNameBill, type VoteRef } from "../_shared/billMatch.ts";

const TIMEOUT_MS = 25_000;

async function legiscan<T>(params: Record<string, string>): Promise<T> {
  const key = getSecret("LEGISCAN_KEY");
  if (!key) throw new Error("LEGISCAN_KEY not configured");
  const r = await fetch(`https://api.legiscan.com/?${new URLSearchParams({ key, ...params })}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!r.ok) throw new Error(`LegiScan ${r.status}`);
  const data = await r.json();
  if (data.status !== "OK") throw new Error(`LegiScan: ${data.alert?.message ?? "error"}`);
  return data as T;
}

const memory = new Map<string, { value: unknown; until: number }>();

/** Function memory, then api_cache, then LegiScan. */
async function cached<T>(key: string, ttlMinutes: number, load: () => Promise<T>): Promise<T> {
  const hit = memory.get(key);
  if (hit && hit.until > Date.now()) return hit.value as T;
  let value = await readCache<T>(key);
  if (value === null) {
    value = await load();
    await writeCache(key, value, ttlMinutes);
  }
  memory.set(key, { value, until: Date.now() + Math.min(ttlMinutes, 60) * 60_000 });
  return value;
}

async function sessionFor(congress: number): Promise<number | null> {
  const list = await cached("legiscan:sessions:US", TTL.BILL_DETAILS, async () => {
    const r = await legiscan<{ sessions: { session_id: number; year_start: number; special?: number }[] }>({
      op: "getSessionList",
      state: "US",
    });
    return r.sessions.filter((s) => !s.special).map((s) => [s.session_id, s.year_start]);
  });
  return list.find(([, start]) => start === 1789 + (congress - 1) * 2)?.[0] ?? null;
}

const billsFor = (session: number) =>
  cached<BillRow[]>(`legiscan:bills:v1:${session}`, TTL.BILL_DETAILS, async () => {
    const r = await legiscan<{
      masterlist: Record<string, { bill_id?: number; number: string; title: string; status: number | string }>;
    }>({ op: "getMasterList", id: String(session) });
    return Object.values(r.masterlist)
      .filter((b) => b.bill_id)
      .map((b): BillRow => [b.number, b.title, Number(b.status), b.bill_id!]);
  });

interface Person {
  people_id: number;
  name: string;
  last_name: string;
  party: string;
  role: string;
  district: string;
  bioguide_id?: string;
}

const peopleFor = (session: number) =>
  cached<Person[]>(`legiscan:people:v1:${session}`, TTL.LEGISLATOR_BIO, async () => {
    const r = await legiscan<{ sessionpeople: { people: Person[] } }>({ op: "getSessionPeople", id: String(session) });
    return r.sessionpeople.people.map(({ people_id, name, last_name, party, role, district, bioguide_id }) => ({
      people_id, name, last_name, party, role, district, bioguide_id,
    }));
  });

interface RollCallDetail extends VoteRef {
  yea: number;
  nay: number;
  passed: number;
  votes: { people_id: number; vote_text: string }[];
}

async function rollCall(ref: VoteRef, people: Map<number, Person>) {
  const { roll_call: rc } = await legiscan<{ roll_call: RollCallDetail }>({
    op: "getRollCall",
    id: String(ref.roll_call_id),
  });
  return {
    chamber: rc.chamber === "S" ? "Senate" : "House",
    date: rc.date,
    question: rc.desc,
    yea: rc.yea,
    nay: rc.nay,
    passed: rc.passed === 1,
    members: rc.votes.flatMap((v) => {
      const p = people.get(v.people_id);
      // LegiScan writes districts as "HD-GA-5" and "SD-GA".
      const d = /^[HS]D-([A-Z]{2})(?:-(\d+))?/.exec(p?.district ?? "");
      if (!p || !d) return [];
      return [{
        name: p.name,
        last: p.last_name,
        party: p.party,
        state: d[1],
        district: d[2] ? Number(d[2]) : 0,
        bioguide: p.bioguide_id || null,
        vote: v.vote_text,
      }];
    }),
  };
}

interface Article {
  title: string;
  summary: string | null;
  source_summary: string | null;
  source: string;
  published_at: string;
}

async function contextFor(article: Article) {
  // The publisher's own words, never the AI rewrite of them.
  const text = `${article.title}. ${article.source_summary ?? article.summary ?? ""}`;
  if (!mayNameBill(text)) return { bill: null };

  const congress = congressAt(article.published_at);
  const session = await sessionFor(congress);
  if (!session) return { bill: null };
  const match = matchBill(text, article.published_at, await billsFor(session));
  if (!match) return { bill: null };

  const { bill } = await legiscan<{
    bill: { status: number; status_date: string | null; url: string; votes?: VoteRef[] };
  }>({ op: "getBill", id: String(match.row[3]) });
  const votes = decidingVotes(bill.votes ?? [], article.published_at);
  const people = votes.length ? new Map((await peopleFor(session)).map((p) => [p.people_id, p])) : new Map();
  return {
    bill: {
      number: billLabel(match.row[0]),
      // LegiScan's own title can be the name of one small part of a large bill.
      name: match.name,
      congress,
      status: bill.status,
      statusDate: bill.status_date,
      url: bill.url,
    },
    rollCalls: await Promise.all(votes.map((v) => rollCall(v, people))),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const key = new URL(req.url).searchParams.get("key") ?? "";
  if (!/^[0-9a-f]{32}$/.test(key)) return json({ error: "key required" }, 400);

  const cacheKey = `article-context:v1:${key}`;
  const hit = await readCache(cacheKey);
  if (hit) return json(hit);

  try {
    const sb = serviceClient();
    const { data: article, error } = await sb
      .from("news_articles")
      .select("title, summary, source_summary, source, published_at")
      .eq("article_key", key)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!article) return json({ error: "not found" }, 404);
    const { data: rules, error: rulesError } = await sb
      .from("licensed_sources")
      .select("allow_reader")
      .eq("source", article.source)
      .maybeSingle();
    if (rulesError) throw new Error(rulesError.message);

    const context = rules?.allow_reader === false ? { bill: null } : await contextFor(article as Article);
    await writeCache(cacheKey, context, TTL.ARTICLE_CONTEXT);
    return json(context);
  } catch (e) {
    // Not cached, so the next reader tries again. The app shows nothing meanwhile.
    console.error("article-context", key, (e as Error).message);
    return json({ error: "lookup failed" }, 502);
  }
});
