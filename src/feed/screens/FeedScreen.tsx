import { useMemo } from "react";
import { useAllUsers, useFeed } from "../FeedContext";
import { useFeedEmbedded } from "../FeedApp";
import { sortFeed } from "../data";
import { PostCard } from "../components/PostCard";
import { TopBar, FeedShell } from "../components/Shell";
import { GOLD, MUTED, NAVY_2, BLUE, INK } from "../components/Badges";
import { LiveNewsList } from "@/components/news/LiveNewsList";

export const FeedScreen = () => {
  const { posts, setScreen } = useFeed();
  const embedded = useFeedEmbedded();
  const allUsers = useAllUsers();
  const sorted = useMemo(() => sortFeed(posts, allUsers), [posts, allUsers]);

  return (
    <FeedShell>
      <TopBar title="Today's civic conversation" />

      <div className="mx-4 mt-3 rounded-xl border p-2.5 text-[11px]" style={{ borderColor: `${BLUE}30`, background: `${BLUE}14`, color: INK }}>
        <span className="font-bold" style={{ color: GOLD }}>Smart sort:</span>{" "}
        <span style={{ color: MUTED }}>Civic Index → vote context → recency → engagement</span>
      </div>

      <div className="px-4 pt-3">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
          Live civic headlines
        </p>
        <LiveNewsList source={{ mode: "civic" }} limit={3} compact />
      </div>

      <div className="space-y-3 px-4 pb-6 pt-3">
        {sorted.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>

      {!embedded && (
        <button
          onClick={() => setScreen("compose")}
          className="fixed bottom-20 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full font-bold shadow-lg"
          style={{ background: GOLD, color: NAVY_2 }}
          aria-label="New post"
        >
          +
        </button>
      )}
    </FeedShell>
  );
};
