import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ExternalLink, RefreshCw } from "lucide-react";
import { RSS_FEEDS, type RssBias, type RssFeed } from "@/data/rssFeeds";
import { fetchAllRssFeeds, type FeedResult, type RssItem } from "@/data/rssApi";
import { fetchPoliticalNews } from "@/data/apiConfig";

const BIAS_COLOR: Record<RssBias, string> = {
  Left: "hsl(213 78% 52%)",
  "Center-Left": "hsl(210 70% 55%)",
  Center: "hsl(222 15% 45%)",
  "Center-Right": "hsl(15 75% 55%)",
  Right: "hsl(0 70% 50%)",
  Official: "hsl(43 90% 50%)",
};

const NEWSAPI_FEED: RssFeed = {
  name: "NewsAPI Top Politics",
  url: "https://newsapi.org/v2/top-headlines",
  bias: "Center",
  icon: "🗞️",
};

const fmtDate = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const diff = (Date.now() - d.getTime()) / 36e5;
  if (diff < 24) return `${Math.max(1, Math.round(diff))}h ago`;
  return `${Math.round(diff / 24)}d ago`;
};

type SourceFilter = "All" | string;

const News = () => {
  const [results, setResults] = useState<FeedResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<SourceFilter>("All");

  const load = async () => {
    setLoading(true);
    const [rss, newsapi] = await Promise.all([
      fetchAllRssFeeds(),
      fetchPoliticalNews(),
    ]);
    const newsFeed: FeedResult = {
      feed: NEWSAPI_FEED,
      items: newsapi.map((a) => ({
        title: a.title,
        link: a.url,
        description: a.description ?? "",
        pubDate: a.publishedAt ?? "",
      })),
      error: newsapi.length === 0 ? "no articles" : undefined,
    };
    setResults([newsFeed, ...rss]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const allFeeds = useMemo<RssFeed[]>(() => [NEWSAPI_FEED, ...RSS_FEEDS], []);

  const flat = useMemo(() => {
    const filtered = source === "All" ? results : results.filter((r) => r.feed.name === source);
    const items: { item: RssItem; feed: FeedResult["feed"] }[] = [];
    filtered.forEach((r) => r.items.forEach((item) => items.push({ item, feed: r.feed })));
    items.sort((a, b) => {
      const ta = new Date(a.item.pubDate).getTime() || 0;
      const tb = new Date(b.item.pubDate).getTime() || 0;
      return tb - ta;
    });
    // dedupe by normalized title
    const seen = new Set<string>();
    return items.filter(({ item }) => {
      const key = (item.title ?? "").trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [results, source]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="container flex items-center justify-between py-4">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <h1 className="font-display text-lg font-bold">Politics Newsroom</h1>
          <button
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs hover:bg-muted"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        <div className="container flex gap-1.5 overflow-x-auto pb-3">
          {(["All", ...RSS_FEEDS.map((f) => f.name)] as SourceFilter[]).map((s) => {
            const feed = RSS_FEEDS.find((f) => f.name === s);
            const active = source === s;
            return (
              <button
                key={s}
                onClick={() => setSource(s)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                  active ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:bg-muted/70"
                }`}
              >
                {feed?.icon ?? "📰"} {s}
              </button>
            );
          })}
        </div>
      </header>

      <main className="container py-6">
        {loading && results.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Loading feeds…</p>
        ) : flat.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">No articles available.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {flat.map(({ item, feed }, i) => (
              <li key={`${feed.name}-${i}`}>
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col rounded-xl border border-border/60 bg-card p-4 transition hover:border-border hover:shadow-soft"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                      style={{ background: BIAS_COLOR[feed.bias] }}
                    >
                      {feed.icon} {feed.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{feed.bias}</span>
                  </div>
                  <h3 className="text-sm font-semibold leading-snug group-hover:text-primary">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-1 line-clamp-3 text-[12px] leading-snug text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-3 text-[10px] text-muted-foreground">
                    <span>{fmtDate(item.pubDate)}</span>
                    <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-primary">
                      Read <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}

        {!loading && results.some((r) => r.error) && (
          <div className="mt-6 rounded-lg border border-border/60 bg-muted/40 p-3 text-xs text-muted-foreground">
            <p className="font-semibold">Some feeds couldn't be loaded:</p>
            <ul className="mt-1 list-disc pl-5">
              {results.filter((r) => r.error).map((r) => (
                <li key={r.feed.name}>{r.feed.name}</li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
};

export default News;
