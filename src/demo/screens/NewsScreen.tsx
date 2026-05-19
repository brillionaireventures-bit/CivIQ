import { useRef, useState } from "react";
import { news, type BillCategory } from "@/data/civiq";
import { useDemo } from "../DemoContext";
import { useRealtimeFeed } from "@/hooks/useRealtimeFeed";
import { NewContentBanner } from "@/components/live/NewContentBanner";
import { LiveIndicator } from "@/components/live/LiveIndicator";

interface LiveArticle {
  id: string;
  source: string;
  title: string;
  summary: string | null;
  url: string;
  image_url: string | null;
  category: string | null;
  published_at: string | null;
  created_at: string;
}

const categories: ("All" | BillCategory)[] = [
  "All",
  "Healthcare",
  "Education",
  "Climate",
  "Civil Rights",
  "Tech",
  "Defense",
  "Economy",
];

const sourceColor: Record<string, string> = {
  Reuters: "bg-[hsl(15_75%_50%)]/15 text-[hsl(15_75%_40%)]",
  AP: "bg-[hsl(0_70%_45%)]/15 text-[hsl(0_70%_38%)]",
  NPR: "bg-[hsl(210_80%_42%)]/15 text-[hsl(210_80%_36%)]",
  "PBS NewsHour": "bg-[hsl(270_50%_50%)]/15 text-[hsl(270_50%_42%)]",
};

const fmtDate = (iso: string) => {
  const d = new Date(iso);
  const now = Date.now();
  const diff = (now - d.getTime()) / (1000 * 60 * 60);
  if (diff < 24) return `${Math.round(diff)}h ago`;
  return `${Math.round(diff / 24)}d ago`;
};

export const NewsScreen = () => {
  const [cat, setCat] = useState<(typeof categories)[number]>("All");
  useDemo();
  const scrollRef = useRef<HTMLUListElement>(null);
  const { items: liveArticles, pendingCount, applyPending, status } = useRealtimeFeed<LiveArticle>({
    table: "news_articles",
    orderBy: "created_at",
    cacheKey: "news_articles",
    limit: 50,
  });

  const liveAsFeed = liveArticles.map((a) => ({
    id: a.id,
    source: a.source,
    headline: a.title,
    summary: a.summary ?? "",
    url: a.url,
    category: (a.category ?? "Politics") as any,
    readMinutes: 3,
    publishedAt: a.published_at ?? a.created_at,
  }));
  const combined = [...liveAsFeed, ...news];
  const filtered = cat === "All" ? combined : combined.filter((n) => n.category === cat);

  const scrollToTop = () => {
    applyPending();
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex h-full flex-col">
      <header className="px-5 pt-12 pb-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Newsroom
          </p>
          <LiveIndicator status={status} />
        </div>
        <h1 className="font-display text-2xl font-bold leading-tight">
          Today's politics, no spin
        </h1>
      </header>

      {/* Filters */}
      <div className="flex gap-1.5 overflow-x-auto px-5 pb-3">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition ${
              cat === c
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <NewContentBanner count={pendingCount} label="story" onTap={scrollToTop} />

      {/* List */}
      <ul ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto px-3 pb-24">

        {filtered.map((n) => (
          <li key={n.id}>
            <a
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl border border-border/60 bg-card p-3 transition hover:border-border hover:bg-card/80"
            >
              <div className="mb-1.5 flex items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${sourceColor[n.source]}`}
                >
                  {n.source}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {n.category} · {n.readMinutes} min · {fmtDate(n.publishedAt)}
                </span>
              </div>
              <h3 className="text-sm font-semibold leading-snug">{n.headline}</h3>
              <p className="mt-1 text-[12px] leading-snug text-muted-foreground">
                {n.summary}
              </p>
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-primary">
                Read on {n.source} →
              </p>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};
