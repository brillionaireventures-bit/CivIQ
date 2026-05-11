import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, Search, Loader2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useDemo } from "../DemoContext";
import { bills, getBill, news, representatives, votes, type NewsArticle, type Vote, type Bill, type Representative } from "@/data/civiq";
import { NewsCard } from "../components/feed-cards/NewsCard";
import { VoteCard } from "../components/feed-cards/VoteCard";
import { CivicFactCard, type CivicFact } from "../components/feed-cards/CivicFactCard";
import { SearchOverlay } from "../components/SearchOverlay";

type Tab = "foryou" | "votes" | "news";

const civicFacts: CivicFact[] = [
  { id: "f1", stat: "74% of Americans don't know how their rep voted on key issues.", context: "CivIQ shows you their actual votes — in plain English.", quiz: true },
  { id: "f2", stat: "Congress holds about 600 roll-call votes per year.", context: "We surface the ones that affect your district.", quiz: false },
  { id: "f3", stat: "Only 27% of Gen Z voted in the 2022 midterms.", context: "Knowing how your reps voted is step one.", quiz: true },
  { id: "f4", stat: "There are 535 voting members of Congress.", context: "100 senators + 435 representatives. Test your knowledge.", quiz: true },
  { id: "f5", stat: "A bill becomes law after passing both chambers + presidential signature.", context: "Or a 2/3 override after a veto.", quiz: false },
  { id: "f6", stat: "Members of Congress serve unlimited terms.", context: "There are no term limits — only elections.", quiz: true },
];

interface NewsItem { kind: "news"; key: string; article: NewsArticle }
interface VoteItem { kind: "vote"; key: string; vote: Vote; bill: Bill; rep: Representative }
interface FactItem { kind: "fact"; key: string; fact: CivicFact }
type Item = NewsItem | VoteItem | FactItem;

const buildAll = (): { news: NewsItem[]; votes: VoteItem[]; facts: FactItem[] } => {
  const newsItems: NewsItem[] = [...news]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((a) => ({ kind: "news", key: `n-${a.id}`, article: a }));

  // Prioritize votes from GA reps (default ZIP 30314 → Atlanta, GA) then everyone else
  const gaIds = new Set(representatives.filter((r) => r.state === "GA").map((r) => r.id));
  const voteItems: VoteItem[] = [...votes]
    .map((v) => {
      const rep = representatives.find((r) => r.id === v.repId);
      const bill = getBill(v.billId);
      return rep && bill ? { kind: "vote" as const, key: `v-${v.id}`, vote: v, bill, rep } : null;
    })
    .filter((x): x is VoteItem => !!x)
    .sort((a, b) => {
      const ag = gaIds.has(a.rep.id) ? 0 : 1;
      const bg = gaIds.has(b.rep.id) ? 0 : 1;
      if (ag !== bg) return ag - bg;
      return b.vote.date.localeCompare(a.vote.date);
    });

  const factItems: FactItem[] = civicFacts.map((f) => ({ kind: "fact", key: `f-${f.id}`, fact: f }));
  return { news: newsItems, votes: voteItems, facts: factItems };
};

const interleave = (n: NewsItem[], v: VoteItem[], f: FactItem[]): Item[] => {
  const out: Item[] = [];
  let i = 0;
  while (i < n.length || i < v.length || i < f.length) {
    if (i < n.length) out.push(n[i]);
    if (i < v.length) out.push(v[i]);
    if (i < f.length) out.push(f[i % f.length]);
    i++;
  }
  return out;
};

const PAGE = 8;

export const HomeScreen = () => {
  const [tab, setTab] = useState<Tab>("foryou");
  const [searchOpen, setSearchOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [seed, setSeed] = useState(0); // bumped on refresh to remount
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const data = useMemo(() => buildAll(), [seed]);
  const fullList: Item[] = useMemo(() => {
    if (tab === "votes") return data.votes;
    if (tab === "news") return data.news;
    return interleave(data.news, data.votes, data.facts);
  }, [tab, data]);

  const visible = fullList.slice(0, page * PAGE);
  const hasMore = visible.length < fullList.length;

  // Reset paging when tab changes
  useEffect(() => setPage(1), [tab, seed]);

  // Infinite scroll
  useEffect(() => {
    if (!hasMore) return;
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries[0].isIntersecting && setPage((p) => p + 1),
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, visible.length]);

  // Pull-to-refresh (touch)
  const pullRef = useRef<{ startY: number; pulling: boolean }>({ startY: 0, pulling: false });
  const [pullDist, setPullDist] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    if ((scrollRef.current?.scrollTop ?? 0) <= 0) {
      pullRef.current = { startY: e.touches[0].clientY, pulling: true };
    }
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!pullRef.current.pulling) return;
    const d = e.touches[0].clientY - pullRef.current.startY;
    if (d > 0) setPullDist(Math.min(d, 80));
  };
  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setSeed((s) => s + 1);
      setRefreshing(false);
      setPullDist(0);
    }, 700);
  }, []);
  const onTouchEnd = () => {
    if (pullDist > 60) refresh();
    else setPullDist(0);
    pullRef.current.pulling = false;
  };

  return (
    <div className="relative flex h-full flex-col bg-background">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-border bg-background/95 px-4 pb-3 pt-12 backdrop-blur">
        <Logo />
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Notifications"
            className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Bell className="h-5 w-5" />
          </button>
          <button
            aria-label="Profile"
            className="ml-1 grid h-8 w-8 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground"
          >
            YO
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="sticky top-0 z-10 flex border-b border-border bg-background/95 backdrop-blur">
        {([
          { id: "foryou", label: "For You" },
          { id: "votes", label: "Votes" },
          { id: "news", label: "News" },
        ] as { id: Tab; label: string }[]).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex-1 py-3 text-sm transition ${
                active ? "font-bold text-foreground" : "font-medium text-muted-foreground"
              }`}
            >
              {t.label}
              {active && (
                <span className="absolute inset-x-6 bottom-0 h-0.5 rounded-full bg-accent" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Feed */}
      <div
        ref={scrollRef}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="flex-1 overflow-y-auto"
      >
        {(refreshing || pullDist > 0) && (
          <div
            className="flex items-center justify-center text-muted-foreground transition-all"
            style={{ height: refreshing ? 48 : pullDist }}
          >
            {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : (
              <span className="text-[11px] uppercase tracking-wider">{pullDist > 60 ? "Release to refresh" : "Pull to refresh"}</span>
            )}
          </div>
        )}

        <div className="space-y-3 px-4 pb-6 pt-3">
          {visible.map((item) => {
            if (item.kind === "news") return <NewsCard key={item.key} article={item.article} />;
            if (item.kind === "vote") return <VoteCard key={item.key} vote={item.vote} bill={item.bill} rep={item.rep} />;
            return <CivicFactCard key={item.key} fact={item.fact} />;
          })}

          {hasMore && (
            <div ref={sentinelRef} className="flex items-center justify-center py-6 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          )}
          {!hasMore && visible.length > 0 && (
            <p className="py-6 text-center text-[11px] uppercase tracking-wider text-muted-foreground">
              You're all caught up
            </p>
          )}
        </div>
      </div>

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </div>
  );
};
