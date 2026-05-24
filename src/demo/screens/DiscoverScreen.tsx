import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useDemo } from "../DemoContext";
import {
  getLocalNewsByZip,
  type LocalNewsResult,
  type NewsApiArticle,
} from "@/services/newsService";
import {
  LocalNewsCard,
  LocalNewsCardSkeleton,
} from "../components/LocalNewsCard";
import { LocalNewsArticleModal } from "../components/LocalNewsArticleModal";

const ZIP_KEY = "civiq:local-news-zip";

export const DiscoverScreen = () => {
  const { registerScrollContainer } = useDemo();
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => registerScrollContainer("discover", scrollRef), [registerScrollContainer]);

  const [zip, setZip] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LocalNewsResult | null>(null);
  const [active, setActive] = useState<NewsApiArticle | null>(null);

  async function runSearch(z: string) {
    if (!/^\d{5}$/.test(z)) return;
    setLoading(true);
    setResult(null);
    try {
      localStorage.setItem(ZIP_KEY, z);
    } catch {}
    const r = await getLocalNewsByZip(z);
    setResult(r);
    setLoading(false);
  }

  // Auto-load persisted ZIP on mount
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(ZIP_KEY);
    } catch {}
    if (saved && /^\d{5}$/.test(saved)) {
      setZip(saved);
      runSearch(saved);
    }
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    runSearch(zip);
  }

  const articles = result?.status === "ok" ? result.articles : [];
  const showEmpty =
    !loading &&
    result != null &&
    (result.status === "invalid_zip" || result.status === "empty");
  const place = result?.status === "ok" ? result.place : result?.status === "empty" ? result.place : null;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="px-5 pt-12 pb-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Discover
        </p>
        <h1 className="font-display text-2xl font-bold leading-tight">
          Local news in your area
        </h1>
      </header>

      {/* Search */}
      <div className="px-5 pb-3">
        <form onSubmit={onSubmit} className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={zip}
            onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
            inputMode="numeric"
            pattern="\d{5}"
            maxLength={5}
            placeholder="Enter ZIP code for local news"
            className="w-full rounded-xl border border-border bg-muted/40 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent focus:bg-background"
          />
        </form>
        {place && !loading && result?.status === "ok" && (
          <p className="mt-2 text-[11px] text-muted-foreground">
            Showing news for {place.city}, {place.state}
          </p>
        )}
      </div>

      {/* Body */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 pb-24">
        <div className="space-y-2 px-2">
          {loading &&
            Array.from({ length: 6 }).map((_, i) => <LocalNewsCardSkeleton key={i} />)}

          {!loading && articles.length > 0 &&
            articles.map((a) => (
              <LocalNewsCard key={a.url} article={a} onOpen={setActive} />
            ))}

          {showEmpty && (
            <div className="rounded-xl border border-border/60 bg-card p-4 text-center text-sm text-muted-foreground">
              No local news found for this area — try a nearby ZIP code
            </div>
          )}

          {!loading && !result && (
            <p className="px-1 pt-4 text-center text-xs text-muted-foreground">
              Enter a 5-digit ZIP code to see local news from your area.
            </p>
          )}
        </div>
      </div>

      <LocalNewsArticleModal article={active} onClose={() => setActive(null)} />
    </div>
  );
};
