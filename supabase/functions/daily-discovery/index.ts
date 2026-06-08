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
    .select("category, bill_title, bill_number, bill_summary, rep_name, rep_party, rep_state, bioguide_id, vote_date")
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

  // 3) Leader of the day — most active member in votes_live
  const repCounts = new Map<string, { count: number; row: NonNullable<typeof trendingBill> }>();
  for (const r of voteRows ?? []) {
    if (!r.bioguide_id) continue;
    const existing = repCounts.get(r.bioguide_id);
    if (existing) existing.count++;
    else repCounts.set(r.bioguide_id, { count: 1, row: r });
  }
  const topRep = [...repCounts.values()].sort((a, b) => b.count - a.count)[0]?.row;

  const recentActions: string[] = [];
  if (topRep) {
    const repVotes = (voteRows ?? []).filter((v) => v.bioguide_id === topRep.bioguide_id).slice(0, 3);
    for (const v of repVotes) {
      recentActions.push(`Voted on ${v.bill_number ?? "bill"}: ${(v.bill_title ?? "").slice(0, 80)}`);
    }
  }
  while (recentActions.length < 3) recentActions.push("Trending on CivIQ feed");

  const leaderOfDay = topRep
    ? {
        bioguideId: topRep.bioguide_id ?? "",
        name: topRep.rep_name ?? "Member of Congress",
        title: "U.S. Congress",
        state: topRep.rep_state ?? "",
        party: topRep.rep_party ?? "I",
        photo: topRep.bioguide_id
          ? `https://bioguide.congress.gov/bioguide/photo/${topRep.bioguide_id[0]}/${topRep.bioguide_id}.jpg`
          : "",
        recentActions: recentActions.slice(0, 3),
      }
    : {
        bioguideId: "",
        name: "Spotlight unavailable",
        title: "U.S. Congress",
        state: "",
        party: "I",
        photo: "",
        recentActions,
      };

  return { newsHeadlines, topicOfDay, leaderOfDay };
}

async function fetchHeadlines() {
  const key = Deno.env.get("NEWSAPI_KEY");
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
