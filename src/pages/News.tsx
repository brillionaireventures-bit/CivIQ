import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, ExternalLink, RefreshCw } from "lucide-react";
import { NewsLink } from "@/components/news/NewsLink";
import { NEWS_SOURCES, type NewsBias } from "@/data/newsSources";
import { useLiveNews } from "@/hooks/useLiveNews";
import { useReaderOpen } from "@/hooks/useReaderOpen";
import { useFeedScroll, useFeedView } from "@/lib/feedSpot";
import { useSourceRules } from "@/services/sourceRulesService";
import { getAllNews } from "@/services/newsService";

const BIAS_COLOR: Record<NewsBias, string> = {
  Left: "hsl(213 78% 52%)",
  "Center-Left": "hsl(210 70% 55%)",
  Center: "hsl(222 15% 45%)",
  "Center-Right": "hsl(15 75% 55%)",
  Right: "hsl(0 70% 50%)",
};

const fmtDate = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const diff = (Date.now() - d.getTime()) / 36e5;
  if (diff < 24) return `${Math.max(1, Math.round(diff))}h ago`;
  return `${Math.round(diff / 24)}d ago`;
};

const SOURCE_TABS: string[] = ["All", ...Object.keys(NEWS_SOURCES)];

const News = () => {
  const [source, setSource] = useFeedView("newsroom-source", "All", SOURCE_TABS);
  useFeedScroll("window");
  const readerOpen = useReaderOpen();
  const rulesFor = useSourceRules();
  useLiveNews();
  const { data, isFetching, isLoading, isError, refetch } = useQuery({
    queryKey: ["news", "all", source],
    queryFn: () => getAllNews(source === "All" ? undefined : source),
    // Hold still while an article is open on top, once there is something to show.
    enabled: (q) => !readerOpen || q.state.data === undefined,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });

  const stories = useMemo(() => {
    const seen = new Set<string>();
    return (data ?? []).filter((s) => {
      // Two outlets can carry the same wire story under the same headline.
      const key = s.title.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [data]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="container flex items-center justify-between py-4">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <h1 className="font-display text-lg font-bold">Politics Newsroom</h1>
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs hover:bg-muted"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        <div className="container flex gap-1.5 overflow-x-auto pb-3">
          {SOURCE_TABS.map((s) => {
            const active = source === s;
            return (
              <button
                key={s}
                onClick={() => setSource(s)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                  active ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:bg-muted/70"
                }`}
              >
                {NEWS_SOURCES[s]?.icon ?? "📰"} {s}
              </button>
            );
          })}
        </div>
      </header>

      <main className="container py-6">
        {isLoading ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Loading news…</p>
        ) : isError ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Could not load news. Try Refresh.</p>
        ) : stories.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">No articles available.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {stories.map((item) => {
              const info = NEWS_SOURCES[item.source.name];
              return (
              <li key={item.url}>
                <NewsLink
                  id={item.key}
                  url={item.url}
                  source={item.source.name}
                  className="group flex h-full flex-col rounded-xl border border-border/60 bg-card p-4 transition hover:border-border hover:shadow-soft"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                      style={{ background: BIAS_COLOR[info?.bias ?? "Center"] }}
                    >
                      {info?.icon ?? "📰"} {item.source.name}
                    </span>
                    {info?.bias && <span className="text-[10px] text-muted-foreground">{info.bias}</span>}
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
                    <span>{fmtDate(item.publishedAt)}</span>
                    <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-primary">
                      Read{" "}
                      {rulesFor(item.source.name).reader ? (
                        <ChevronRight className="h-3 w-3" />
                      ) : (
                        <ExternalLink className="h-3 w-3" />
                      )}
                    </span>
                  </div>
                </NewsLink>
              </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
};

export default News;
