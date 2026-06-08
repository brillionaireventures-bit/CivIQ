import { Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAllUsers, useFeed } from "@/feed/FeedContext";
import { sortFeed, formatTimeAgo } from "@/feed/data";
import { useMemo } from "react";

export interface TopicOfDay {
  slug: string;
  title: string;
  summary: string;
  source: string;
  trendingScore: number;
}

export const TopicOfTheDay = ({
  topic,
  hasQuizzedToday,
  score,
}: {
  topic: TopicOfDay;
  hasQuizzedToday: boolean;
  score: number | null;
}) => {
  const navigate = useNavigate();
  const { posts } = useFeed();
  const users = useAllUsers();

  const topicPosts = useMemo(() => {
    const needle = topic.title.toLowerCase().split(/\s+/).filter((w) => w.length > 4).slice(0, 3);
    const matched = posts.filter((p) => needle.some((n) => p.text.toLowerCase().includes(n)));
    return sortFeed(matched.length ? matched : posts, users).slice(0, 3);
  }, [posts, users, topic.title]);

  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <section
      className="rounded-2xl p-5"
      style={{ background: "#111827", border: "1px solid #1E2D45" }}
    >
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest" style={{ color: "#1D6FE8" }}>
        <Calendar className="h-3.5 w-3.5" />
        <span>Today's Topic · {dateLabel}</span>
      </div>

      <h2
        className="mt-2 break-words text-xl leading-tight"
        style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#F9FAFB" }}
      >
        {topic.title}
      </h2>
      <p className="mt-1 text-[11px]" style={{ color: "#9CA3AF", fontFamily: "'DM Sans', sans-serif" }}>
        Trending from {topic.source}
      </p>

      <p className="mt-3 text-[14px] leading-relaxed" style={{ color: "#D1D5DB", fontFamily: "'DM Sans', sans-serif" }}>
        {topic.summary}
      </p>

      {topicPosts.length > 0 && (
        <div className="mt-4 border-t pt-4" style={{ borderColor: "#1E2D45" }}>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest" style={{ color: "#1D6FE8" }}>
            Join the conversation
          </p>
          <ul className="space-y-2">
            {topicPosts.map((p) => {
              const author = users.find((u) => u.id === p.authorId);
              return (
                <li key={p.id} className="flex gap-2 rounded-lg p-2" style={{ background: "#0A0E1A" }}>
                  <span
                    className="flex h-7 w-7 flex-none items-center justify-center rounded-full text-sm"
                    style={{ background: author?.avatarBg ?? "#1E2D45" }}
                  >
                    {author?.avatar ?? "•"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold" style={{ color: "#F9FAFB" }}>
                      {author?.displayName ?? "Citizen"}
                    </p>
                    <p className="line-clamp-2 text-[12px]" style={{ color: "#9CA3AF" }}>
                      "{p.text}"
                    </p>
                    <p className="mt-0.5 text-[10px]" style={{ color: "#6B7280" }}>
                      ♥ {p.agrees} · {formatTimeAgo(p.postedAt)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2">
        {hasQuizzedToday ? (
          <>
            <div
              className="rounded-lg px-3 py-2 text-[13px] font-semibold"
              style={{ background: "#0A0E1A", color: "#F9FAFB", border: "1px solid #1E2D45" }}
            >
              You scored {score ?? 0}/10
            </div>
            <button
              onClick={() => navigate(`/quiz?topic=${topic.slug}`)}
              className="rounded-lg px-4 py-2 text-[13px] font-semibold transition hover:opacity-90"
              style={{ background: "transparent", color: "#1D6FE8", border: "1px solid #1D6FE8" }}
            >
              Retake?
            </button>
          </>
        ) : (
          <button
            onClick={() => navigate(`/quiz?topic=${topic.slug}`)}
            className="rounded-lg px-4 py-2 text-[14px] font-semibold transition hover:opacity-90"
            style={{ background: "#1D6FE8", color: "#FFFFFF" }}
          >
            Take the Quiz
          </button>
        )}
      </div>
    </section>
  );
};
