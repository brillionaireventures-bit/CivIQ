import { getSecret } from "../_shared/env.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const TTL_MIN = 60;

interface DailyDiscovery {
  newsHeadlines: Array<{ id: string; source: string; sourceIcon: string; title: string; url: string; publishedAt: string }>;
  topicOfDay: { slug: string; title: string; summary: string; source: string; trendingScore: number };
  leaderOfDay: { bioguideId: string; name: string; title: string; state: string; party: string; photo: string; recentActions: string[] };
  userQuizStatus: { hasQuizzedToday: boolean; score: number | null };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const today = new Date().toISOString().slice(0, 10);
  const CACHE_KEY = `daily-discovery:v2:${today}`;

  try {
    // Shared cache (everything except per-user quiz status)
    let payload: Omit<DailyDiscovery, "userQuizStatus"> | null = null;
    const { data: cached } = await supabase
      .from("api_cache")
      .select("payload, expires_at")
      .eq("cache_key", CACHE_KEY)
      .maybeSingle();
    if (cached && new Date(cached.expires_at) > new Date()) {
      payload = cached.payload as typeof payload;
    }

    if (!payload) {
      payload = await buildPayload(supabase);
      await supabase.from("api_cache").upsert({
        cache_key: CACHE_KEY,
        payload,
        expires_at: new Date(Date.now() + TTL_MIN * 60_000).toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    // Per-user quiz status (anonymous public app => default false)
    const userQuizStatus = await getUserQuizStatus(req, supabase);

    const result: DailyDiscovery = { ...payload, userQuizStatus };
    return json(result);
  } catch (e) {
    console.error("daily-discovery error:", e);
    return json({ error: (e as Error).message }, 500);
  }
});

async function buildPayload(supabase: ReturnType<typeof createClient>) {
  // 1) News headlines
  const newsHeadlines = await fetchHeadlines();

  // 2) Topic of the day — derive from most recent votes_live category
  const { data: voteRows } = await supabase
    .from("votes_live")
    .select("congress, category, bill_title, bill_number, bill_summary, result, vote_date")
    .order("vote_date", { ascending: false })
    .limit(50);

  const categoryCounts = new Map<string, number>();
  let trendingBill: typeof voteRows extends Array<infer T> ? T : null = null as never;
  for (const r of voteRows ?? []) {
    const c = (r.category ?? "Legislation").trim();
    categoryCounts.set(c, (categoryCounts.get(c) ?? 0) + 1);
    if (!trendingBill) trendingBill = r;
  }
  const topCategory = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const topicTitle = trendingBill?.bill_title ?? topCategory?.[0] ?? "Today in Congress";
  const topicOfDay = {
    slug: slugify(topicTitle),
    title: topicTitle,
    summary:
      trendingBill?.bill_summary?.slice(0, 240) ??
      `Lawmakers are actively moving on ${topCategory?.[0] ?? "legislation"} this week. Track the votes, see how your representatives weighed in, and learn what's at stake.`,
    source: trendingBill ? `Congress · ${trendingBill.bill_number ?? "Recent vote"}` : "Civic Feed",
    trendingScore: topCategory?.[1] ?? 1,
  };

  // 3) Leader of the day — sponsor of the trending bill (via Congress.gov)
  const leaderOfDay = await buildLeader(trendingBill);

  return { newsHeadlines, topicOfDay, leaderOfDay };
}

const FALLBACK_LEADERS = [
  { bioguideId: "S000148", name: "Charles E. Schumer", title: "U.S. Senator", state: "NY", party: "D" },
  { bioguideId: "J000299", name: "Hakeem S. Jeffries", title: "U.S. Representative", state: "NY", party: "D" },
  { bioguideId: "T000250", name: "John Thune", title: "U.S. Senator", state: "SD", party: "R" },
  { bioguideId: "J000304", name: "Mike Johnson", title: "U.S. Representative", state: "LA", party: "R" },
];

function photoUrl(bio: string) {
  return `https://bioguide.congress.gov/bioguide/photo/${bio[0]}/${bio}.jpg`;
}

function parseBillNumber(s: string | null | undefined): { type: string; number: string } | null {
  if (!s) return null;
  const m = s.replace(/\s+/g, "").match(/^([A-Za-z]+)(\d+)$/);
  if (!m) return null;
  return { type: m[1].toLowerCase(), number: m[2] };
}

async function buildLeader(trendingBill: { congress?: number | null; bill_number?: string | null; result?: string | null } | null) {
  const key = getSecret("API_DATA_GOV_KEY");
  const parsed = parseBillNumber(trendingBill?.bill_number);
  if (key && trendingBill?.congress && parsed) {
    try {
      const url = `https://api.congress.gov/v3/bill/${trendingBill.congress}/${parsed.type}/${parsed.number}?format=json&api_key=${key}`;
      const r = await fetch(url, { headers: { "User-Agent": "CivIQ/1.0" } });
      if (r.ok) {
        const j = await r.json();
        const bill = j.bill ?? {};
        const sponsor = bill.sponsors?.[0];
        if (sponsor?.bioguideId) {
          const isSenate = (bill.originChamber ?? "").toLowerCase().startsWith("sen");
          const actions: string[] = [
            `Sponsored ${trendingBill.bill_number} — ${(bill.title ?? "").slice(0, 70)}`.trim(),
          ];
          if (trendingBill.result) actions.push(`Roll call result: ${trendingBill.result}`);
          // best-effort: pull one more sponsored bill
          try {
            const r2 = await fetch(
              `https://api.congress.gov/v3/member/${sponsor.bioguideId}/sponsored-legislation?format=json&limit=2&api_key=${key}`,
              { headers: { "User-Agent": "CivIQ/1.0" } },
            );
            if (r2.ok) {
              const j2 = await r2.json();
              const other = (j2.sponsoredLegislation ?? []).find(
                (s: { number?: string }) => s.number && s.number !== parsed.number,
              );
              if (other?.title) actions.push(`Also sponsored: ${String(other.title).slice(0, 70)}`);
            }
          } catch { /* noop */ }
          while (actions.length < 3) actions.push("Active on Capitol Hill this week");

          return {
            bioguideId: sponsor.bioguideId,
            name: sponsor.fullName ?? `${sponsor.firstName ?? ""} ${sponsor.lastName ?? ""}`.trim() ?? "Member of Congress",
            title: isSenate ? "U.S. Senator" : "U.S. Representative",
            state: sponsor.state ?? "",
            party: sponsor.party ?? "I",
            photo: photoUrl(sponsor.bioguideId),
            recentActions: actions.slice(0, 3),
          };
        }
      }
    } catch (e) {
      console.warn("sponsor lookup failed", e);
    }
  }

  // Deterministic fallback by day so it rotates
  const idx = Math.floor(Date.now() / 86_400_000) % FALLBACK_LEADERS.length;
  const f = FALLBACK_LEADERS[idx];
  return {
    bioguideId: f.bioguideId,
    name: f.name,
    title: f.title,
    state: f.state,
    party: f.party,
    photo: photoUrl(f.bioguideId),
    recentActions: [
      "Featured leader of the day",
      trendingBill?.bill_title ? `Following: ${trendingBill.bill_title.slice(0, 70)}` : "Tracking active legislation",
      "Tap View Record for full voting history",
    ],
  };
}

async function fetchHeadlines() {
  const key = getSecret("NEWSAPI_KEY");
  if (!key) return [];
  try {
    const url =
      `https://newsapi.org/v2/everything` +
      `?q=${encodeURIComponent("congress OR legislation OR senate OR house")}` +
      `&sources=reuters,associated-press,the-hill,politico,npr,axios` +
      `&language=en&sortBy=publishedAt&pageSize=10&apiKey=${key}`;
    const r = await fetch(url, { headers: { "User-Agent": "CivIQ/1.0" } });
    if (!r.ok) return [];
    const j = await r.json();
    return (j.articles ?? []).slice(0, 10).map((a: Record<string, unknown>, i: number) => ({
      id: `n-${i}`,
      source: (a.source as { name?: string })?.name ?? "News",
      sourceIcon: "📰",
      title: String(a.title ?? ""),
      url: String(a.url ?? "#"),
      publishedAt: String(a.publishedAt ?? new Date().toISOString()),
    }));
  } catch {
    return [];
  }
}

async function getUserQuizStatus(req: Request, supabase: ReturnType<typeof createClient>) {
  const auth = req.headers.get("Authorization");
  if (!auth) return { hasQuizzedToday: false, score: null };
  try {
    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: auth } } },
    );
    const { data: u } = await userClient.auth.getUser();
    if (!u?.user) return { hasQuizzedToday: false, score: null };
    const start = new Date(); start.setUTCHours(0, 0, 0, 0);
    const { data: attempt } = await supabase
      .from("user_quiz_attempts")
      .select("score, completed, completed_at")
      .eq("user_id", u.user.id)
      .gte("completed_at", start.toISOString())
      .eq("completed", true)
      .order("completed_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (attempt) return { hasQuizzedToday: true, score: attempt.score ?? 0 };
    return { hasQuizzedToday: false, score: null };
  } catch {
    return { hasQuizzedToday: false, score: null };
  }
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
