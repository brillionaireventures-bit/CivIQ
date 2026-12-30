// Scheduled job (every 5 minutes, from pg_cron). Checks each RSS feed and saves
// only the stories that news_articles does not have yet. The table's unique url
// keeps repeats out, and inserts reach open apps through Supabase Realtime.
//
// Most checks find nothing new, so each feed's ETag / Last-Modified is kept in
// news_feed_status and sent back: an unchanged feed answers 304 with no body.
import { corsHeaders, json } from "../_shared/cors.ts";
import { serviceClient } from "../_shared/cache.ts";
import { isCronRequest } from "../_shared/cron.ts";
import { type Feed, FEEDS, parseFeed } from "../_shared/rss.ts";

const TIMEOUT_MS = 20_000;

interface FeedStatus {
  url: string;
  etag: string | null;
  last_modified: string | null;
}

type Client = ReturnType<typeof serviceClient>;

async function checkFeed(sb: Client, feed: Feed, prev: FeedStatus | undefined): Promise<number> {
  const headers: Record<string, string> = {
    "User-Agent": "CivIQBot/1.0 (+https://civiqforus.com)",
    Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
  };
  if (prev?.etag) headers["If-None-Match"] = prev.etag;
  if (prev?.last_modified) headers["If-Modified-Since"] = prev.last_modified;

  const checkedAt = new Date().toISOString();
  const res = await fetch(feed.url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
  let added = 0;
  if (res.status !== 304) {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    if (!/<(rss|feed|rdf:RDF)[\s>]/i.test(xml)) throw new Error("not an RSS feed");
    const stories = parseFeed(xml, feed);
    if (stories.length) {
      const { data, error } = await sb
        .from("news_articles")
        .upsert(stories, { onConflict: "url", ignoreDuplicates: true })
        .select("id");
      if (error) throw new Error(`database: ${error.message}`);
      added = data?.length ?? 0;
    }
  }

  // Saved last: if storing the stories failed, the next run reads the feed again.
  const { error } = await sb.from("news_feed_status").upsert({
    url: feed.url,
    source: feed.source,
    etag: res.status === 304 ? prev?.etag ?? null : res.headers.get("etag"),
    last_modified: res.status === 304 ? prev?.last_modified ?? null : res.headers.get("last-modified"),
    last_checked_at: checkedAt,
    last_success_at: checkedAt,
    ...(added > 0 ? { last_new_story_at: checkedAt } : {}),
    last_error: null,
  });
  if (error) console.error("news_feed_status", feed.url, error.message);
  return added;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (!(await isCronRequest(req))) return json({ error: "unauthorized" }, 401);

  const sb = serviceClient();
  const { data } = await sb.from("news_feed_status").select("url, etag, last_modified");
  const status = new Map(((data ?? []) as FeedStatus[]).map((s) => [s.url, s]));

  let inserted = 0;
  const feeds = await Promise.all(
    FEEDS.map(async (feed) => {
      try {
        const added = await checkFeed(sb, feed, status.get(feed.url));
        inserted += added;
        return { source: feed.source, url: feed.url, added };
      } catch (e) {
        // One broken feed must not stop the others.
        const message = (e as Error).message;
        console.error("feed failed", feed.url, message);
        await sb.from("news_feed_status").upsert({
          url: feed.url,
          source: feed.source,
          last_checked_at: new Date().toISOString(),
          last_error: message.slice(0, 300),
        });
        return { source: feed.source, url: feed.url, error: message };
      }
    }),
  );
  return json({ inserted, feeds });
});
