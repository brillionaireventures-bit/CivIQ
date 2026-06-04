import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, MapPin, Loader2 } from "lucide-react";
import type { RepIQRep } from "@/components/RepIQModal";

function deriveChamber(officeName: string): "House" | "Senate" | null {
  const n = officeName.toLowerCase();
  if (n.includes("senate") || n.includes("senator")) return "Senate";
  if (n.includes("house") || n.includes("representative")) return "House";
  return null;
}
import { Logo } from "@/components/Logo";
import { SwipeNavigator } from "@/components/SwipeNavigator";
import { useDemo } from "../DemoContext";
import { useRealtimeFeed } from "@/hooks/useRealtimeFeed";
import { NewContentBanner } from "@/components/live/NewContentBanner";
import {
  bills,
  getBill,
  news,
  representatives,
  votes,
  type NewsArticle,
  type Vote,
  type Bill,
  type Representative,
} from "@/data/civiq";
import { LiveNewsList } from "@/components/news/LiveNewsList";
import { VoteCard } from "../components/feed-cards/VoteCard";
import { CivicFactCard, type CivicFact } from "../components/feed-cards/CivicFactCard";
import { VerdictCard } from "@/components/votes/VerdictCard";
import { DistrictImpactCallout } from "@/components/votes/DistrictImpactCallout";
import { ReactionBar } from "@/components/votes/ReactionBar";
import { DailyDigest } from "@/components/votes/DailyDigest";
import { SearchOverlay } from "../components/SearchOverlay";
import {
  fetchRepresentativesByZip,
  partyCode,
  PARTY_HEX,
  type RepGroup,
  type CivicOfficial,
  type CivicOffice,
} from "@/data/apiConfig";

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

const buildAll = () => {
  const newsItems: NewsItem[] = [...news]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((a) => ({ kind: "news", key: `n-${a.id}`, article: a }));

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
  const max = Math.max(n.length, v.length, f.length);
  for (let i = 0; i < max; i++) {
    if (i < n.length) out.push(n[i]);
    if (i < v.length) out.push(v[i]);
    out.push(f[i % f.length]);
  }
  return out;
};

const PAGE = 6;

const TAB_ORDER: Tab[] = ["foryou", "votes", "news"];

export const HomeScreen = () => {
  const [tab, setTab] = useState<Tab>("foryou");
  const [searchOpen, setSearchOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { setProfileOpen, registerScrollContainer } = useDemo();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { pendingCount: newsPending, applyPending: applyNews } = useRealtimeFeed<{ id: string; created_at: string }>({
    table: "news_articles",
    orderBy: "created_at",
    cacheKey: "news_articles",
    limit: 50,
  });



  useEffect(() => {
    registerScrollContainer("home", scrollRef);
  }, [registerScrollContainer]);

  const idx = TAB_ORDER.indexOf(tab);
  const swipeInternal = (dir: 1 | -1) => {
    const next = idx + dir;
    if (next >= 0 && next < TAB_ORDER.length) {
      setTab(TAB_ORDER[next]);
      setPage(1);
    }
  };

  const data = useMemo(buildAll, []);
  const fullList: Item[] = useMemo(() => {
    if (tab === "votes") return data.votes;
    if (tab === "news") return [];
    // For You: votes + facts only; live news shown above
    return interleave([], data.votes, data.facts);
  }, [tab, data]);

  const visible = fullList.slice(0, page * PAGE);
  const hasMore = visible.length < fullList.length;

  return (
    <div className="relative flex h-full flex-col bg-background">
      {/* BLOCK 1 — Header */}
      <header className="border-b border-border bg-background/95 px-4 pb-3 pt-12 backdrop-blur">
        <div className="flex items-start justify-between">
          <div>
            <Logo />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Track your reps. Stay informed. Take action.
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Notifications"
              className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Bell className="h-5 w-5" />
            </button>
            <button
              onClick={() => setProfileOpen(true)}
              aria-label="Profile"
              className="ml-1 grid h-8 w-8 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground"
            >
              YO
            </button>
          </div>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {/* BLOCK 2 — Find My Reps */}
        <div className="px-4 pt-4">
          <FindMyRepsBlock />
        </div>

        {/* BLOCK 3 — Tabs */}
        <nav className="mt-4 relative flex border-b border-border">
          {([
            { id: "foryou", label: "For You" },
            { id: "votes", label: "Votes" },
            { id: "news", label: "News" },
          ] as { id: Tab; label: string }[]).map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  setPage(1);
                }}
                className={`relative flex-1 py-3 text-sm transition ${
                  active ? "font-bold text-foreground" : "font-medium text-muted-foreground"
                }`}
              >
                {t.label}
              </button>
            );
          })}
          <span
            className="absolute bottom-0 h-0.5 rounded-full bg-accent transition-all duration-300"
            style={{
              width: `${100 / TAB_ORDER.length}%`,
              left: `${(idx * 100) / TAB_ORDER.length}%`,
            }}
          />
        </nav>

        <SwipeNavigator
          onSwipeLeft={() => swipeInternal(1)}
          onSwipeRight={() => swipeInternal(-1)}
        >
        {/* BLOCK 4 — Mixed Feed */}
        <div className="space-y-3 px-4 pb-6 pt-3">
          {tab === "foryou" && (
            <>
              <NewContentBanner count={newsPending} label="story" onTap={applyNews} />
              <div>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Latest civic headlines
                </h3>
                <LiveNewsList source={{ mode: "civic" }} limit={3} compact />
              </div>
            </>
          )}
          {tab === "news" && <LiveNewsList source={{ mode: "civic" }} limit={20} />}
          {tab === "votes" && <DailyDigest />}
          {visible.map((item) => {
            if (item.kind === "news") return null;
            if (item.kind === "vote") {
              if (tab === "votes") {
                return (
                  <div key={item.key} className="space-y-2">
                    <VerdictCard vote={item.vote} bill={item.bill} rep={item.rep} variant="feed" />
                    <DistrictImpactCallout billId={item.bill.id} />
                    <ReactionBar billId={item.bill.id} />
                  </div>
                );
              }
              return <VoteCard key={item.key} vote={item.vote} bill={item.bill} rep={item.rep} />;
            }
            return <CivicFactCard key={item.key} fact={item.fact} />;
          })}

          {hasMore && tab !== "news" && (
            <button
              onClick={() => setPage((p) => p + 1)}
              className="w-full rounded-xl border border-border/60 bg-card py-3 text-sm font-semibold text-muted-foreground transition hover:border-accent/60 hover:text-foreground"
            >
              Load more
            </button>
          )}
        </div>
        </SwipeNavigator>



        {/* BLOCK 5 — Stats strip */}
        <div className="grid grid-cols-3 gap-2 px-4 pb-4">
          <StatCard label="Bills This Session" value={bills.length.toString()} />
          <StatCard label="Votes Tracked" value={votes.length.toString()} />
          <StatCard label="Members in Congress" value="535" />
        </div>

        {/* BLOCK 6 — Footer */}
        <footer className="px-4 pb-8 pt-2 text-center">
          <p className="text-[11px] font-medium text-muted-foreground">civiqforus.com</p>
          <p className="mt-1 text-[10px] text-muted-foreground/80">
            © 2026 Brillionaire Ventures
          </p>
        </footer>
      </div>

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </div>
  );
};

const StatCard = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border border-border/60 bg-card p-3 text-center">
    <p className="font-display text-xl font-bold text-foreground">{value}</p>
    <p className="mt-0.5 text-[10px] text-muted-foreground">{label}</p>
  </div>
);

// ---- BLOCK 2 helper ---------------------------------------------------------

const LEVEL_LABEL: Record<keyof RepGroup, string> = {
  federal: "Federal",
  state: "State",
  local: "Local",
};

const partyLabelFull = { D: "Democrat", R: "Republican", I: "Independent" } as const;

const FindMyRepsBlock = () => {
  const { openRepIQ } = useDemo();
  const [zip, setZip] = useState("");
  const [loading, setLoading] = useState(false);
  const [reps, setReps] = useState<RepGroup | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{5}$/.test(zip.trim())) return;
    setLoading(true);
    const r = await fetchRepresentativesByZip(zip.trim());
    setReps(r.reps);
    setLoading(false);
  }

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Find My Representatives
      </p>
      <form onSubmit={onSubmit} className="mt-2 flex gap-2">
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            inputMode="numeric"
            pattern="\d{5}"
            placeholder="Enter your ZIP code"
            value={zip}
            onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
            className="w-full rounded-full border border-border bg-background px-10 py-2.5 text-sm placeholder:text-muted-foreground focus:border-accent focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading || zip.length !== 5}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-sm font-bold text-accent-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Find
        </button>
      </form>

      {reps && (
        <div className="mt-4 space-y-4">
          {(["federal", "state", "local"] as (keyof RepGroup)[]).map((level) => {
            const items = reps[level];
            if (items.length === 0) return null;
            return (
              <section key={level}>
                <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {LEVEL_LABEL[level]}
                </h3>
                <ul className="space-y-2">
                  {items.map((r, i) => (
                    <MiniRepCard
                      key={`${level}-${i}`}
                      office={r.office}
                      official={r.official}
                      onOpen={openRepIQ}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

const MiniRepCard = ({
  office,
  official,
  onOpen,
}: {
  office: CivicOffice;
  official: CivicOfficial;
  onOpen: (r: RepIQRep) => void;
}) => {
  const p = partyCode(official.party);
  const color = PARTY_HEX[p];
  return (
    <li>
      <button
        type="button"
        onClick={() =>
          onOpen({
            name: official.name,
            photo: official.photoUrl ?? null,
            party: official.party ?? null,
            bioguideId: official.bioguideId ?? null,
            officeName: office.name,
            chamber: deriveChamber(office.name),
          })
        }
        className="flex w-full items-center gap-3 rounded-xl border border-border/60 bg-background p-2.5 text-left transition hover:border-accent/60"
        style={{ borderLeft: `4px solid ${color}` }}
      >
        {official.photoUrl ? (
          <img
            src={official.photoUrl}
            alt={official.name}
            loading="lazy"
            className="h-10 w-10 rounded-full object-cover ring-1 ring-border"
            onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
          />
        ) : (
          <div
            className="grid h-10 w-10 place-items-center rounded-full text-sm font-bold text-primary-foreground"
            style={{ backgroundColor: color }}
          >
            {official.name?.[0] ?? "?"}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{official.name}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <span
              className="rounded-full px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground"
              style={{ backgroundColor: color }}
            >
              {partyLabelFull[p]}
            </span>
            <span className="truncate text-[11px] text-muted-foreground">{office.name}</span>
          </div>
        </div>
      </button>
    </li>
  );
};
