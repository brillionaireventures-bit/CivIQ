import { useEffect, useMemo, useRef, useState } from "react";
import { Globe } from "lucide-react";
import { useDemo } from "../DemoContext";
import { supabase } from "@/integrations/supabase/client";
import { smartFetch } from "@/lib/smartFetch";
import { useFeedScroll } from "@/lib/feedSpot";
import { TTL } from "@/lib/ttl";
import { LiveNewsTicker, type TickerItem } from "../components/discover/LiveNewsTicker";
import { TopicOfTheDay, type TopicOfDay } from "../components/discover/TopicOfTheDay";
import { LeaderOfTheDay, type LeaderOfDay } from "../components/discover/LeaderOfTheDay";
import { QuizOfferCTA } from "../components/discover/QuizOfferCTA";
import { GlobalLeadersModal } from "../components/discover/GlobalLeadersModal";
import { PostCard } from "@/feed/components/PostCard";
import { useAllUsers, useFeed } from "@/feed/FeedContext";
import { sortFeed } from "@/feed/data";

interface DailyDiscovery {
  newsHeadlines: TickerItem[];
  topicOfDay: TopicOfDay;
  leaderOfDay: LeaderOfDay;
  userQuizStatus: { hasQuizzedToday: boolean; score: number | null };
}

const SectionSkeleton = ({ h = 140 }: { h?: number }) => (
  <div className="animate-pulse rounded-2xl" style={{ background: "#111827", border: "1px solid #1E2D45", height: h }} />
);

const GlobalLeadersTile = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="flex w-full items-center justify-between rounded-2xl px-4 py-4 transition-colors"
    style={{ background: "#111827", border: "1px solid #1E2D45" }}
    onMouseOver={(e) => (e.currentTarget.style.background = "#162032")}
    onMouseOut={(e) => (e.currentTarget.style.background = "#111827")}
  >
    <div className="flex items-center gap-3">
      <div
        className="flex h-10 w-10 items-center justify-center rounded-full"
        style={{ background: "#1D6FE822", border: "1px solid #1D6FE855" }}
      >
        <Globe size={20} color="#1D6FE8" />
      </div>
      <div>
        <div className="text-sm font-semibold" style={{ color: "#F9FAFB", fontFamily: "'DM Sans', sans-serif" }}>
          Explore global leaders
        </div>
        <div className="text-xs" style={{ color: "#8899BB", fontFamily: "'DM Sans', sans-serif" }}>
          Tap to view the world map
        </div>
      </div>
    </div>
    <span style={{ color: "#1D6FE8", fontSize: 18 }}>›</span>
  </button>
);

export const DiscoverScreen = () => {
  const { registerScrollContainer } = useDemo();
  const scrollRef = useRef<HTMLDivElement>(null);
  useFeedScroll("discover", scrollRef);
  useEffect(() => registerScrollContainer("discover", scrollRef), [registerScrollContainer]);

  const [ticker, setTicker] = useState<TickerItem[]>([]);
  const [daily, setDaily] = useState<DailyDiscovery | null>(null);
  const [loading, setLoading] = useState(true);
  const [globeOpen, setGlobeOpen] = useState(false);

  const { posts } = useFeed();
  const users = useAllUsers();

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [tickerRes, dailyRes] = await Promise.all([
          smartFetch<TickerItem[]>(
            "discover:ticker",
            async () => {
              const { data, error } = await supabase.functions.invoke("news-ticker");
              if (error) throw error;
              return (data?.items ?? []) as TickerItem[];
            },
            TTL.NEWS_TICKER,
          ),
          smartFetch<DailyDiscovery>(
            `discover:daily:v2:${new Date().toISOString().slice(0, 10)}`,
            async () => {
              const { data, error } = await supabase.functions.invoke("daily-discovery");
              if (error) throw error;
              return data as DailyDiscovery;
            },
            TTL.DISCOVERY_DAILY,
          ),
        ]);
        if (!alive) return;
        setTicker(tickerRes);
        setDaily(dailyRes);
      } catch (e) {
        console.error("[discover] load failed", e);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const topicSlug = daily?.topicOfDay.slug ?? "today";
  const topicTitle = daily?.topicOfDay.title ?? "";

  const sortedFeed = useMemo(() => {
    const base = sortFeed(posts, users);
    if (!topicTitle) return base;
    const needle = topicTitle.toLowerCase().split(/\s+/).filter((w) => w.length > 4).slice(0, 3);
    const matches: typeof base = [];
    const rest: typeof base = [];
    for (const p of base) {
      const hay = p.text.toLowerCase();
      (needle.some((n) => hay.includes(n)) ? matches : rest).push(p);
    }
    return [...matches, ...rest];
  }, [posts, users, topicTitle]);

  return (
    <div className="flex h-full flex-col" style={{ background: "#0A0E1A" }}>
      {/* Header */}
      <header className="px-4 pb-2 pt-12 md:px-8">
        <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#1D6FE8" }}>
          Discover
        </p>
        <h1
          className="text-2xl leading-tight"
          style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#F9FAFB" }}
        >
          Today on CivIQ
        </h1>
      </header>

      <div ref={scrollRef} data-feed-scroll="discover" className="min-h-0 flex-1 overflow-y-auto">
        {/* Ticker */}
        <div className="mb-4">
          <LiveNewsTicker items={ticker} />
        </div>

        <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 pb-24 md:px-8">
          <GlobalLeadersTile onClick={() => setGlobeOpen(true)} />

          {loading || !daily ? (
            <>
              <SectionSkeleton h={220} />
              <SectionSkeleton h={260} />
              <SectionSkeleton h={70} />
            </>
          ) : (
            <>
              <TopicOfTheDay
                topic={daily.topicOfDay}
                hasQuizzedToday={daily.userQuizStatus.hasQuizzedToday}
                score={daily.userQuizStatus.score}
              />
              <LeaderOfTheDay leader={daily.leaderOfDay} topicSlug={topicSlug} />
              {!daily.userQuizStatus.hasQuizzedToday && (
                <QuizOfferCTA
                  leaderName={daily.leaderOfDay.name}
                  topicTitle={daily.topicOfDay.title}
                  topicSlug={topicSlug}
                />
              )}
            </>
          )}

          {/* Civic Feed */}
          <div className="mt-2">
            <p
              className="mb-2 text-[10px] font-bold uppercase tracking-widest"
              style={{ color: "#1D6FE8" }}
            >
              Civic Feed
            </p>
            <div className="space-y-3">
              {sortedFeed.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <GlobalLeadersModal open={globeOpen} onClose={() => setGlobeOpen(false)} />
    </div>
  );
};
