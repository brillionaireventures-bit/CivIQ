import { ArrowLeft, Settings } from "lucide-react";
import { useFeed, useAllUsers } from "../FeedContext";
import { PostCard } from "../components/PostCard";
import { quizzes, tierConfig, tierForScore } from "../data";
import { Avatar, BLUE, CivicIndexBadge, GOLD, INK, MUTED, NAVY_2, NAVY_3, OutlookBadge, TierPill } from "../components/Badges";
import { TopBar, FeedShell } from "../components/Shell";

const stanceColor = (s: "left" | "center" | "right") =>
  s === "left" ? "#3D90F0" : s === "right" ? "#E0653D" : GOLD;

export const ProfileScreen = () => {
  const { viewingUserId, setViewingUserId, me, posts, setScreen, setActiveQuizId } = useFeed();
  const allUsers = useAllUsers();
  const user = allUsers.find((u) => u.id === viewingUserId) ?? me;
  const isMe = user.id === me.id;
  const tier = tierForScore(user.civicIndex);
  const cfg = tierConfig(tier);
  const userPosts = posts.filter((p) => p.authorId === user.id);
  const completedCount = user.completedQuizIds.length;
  const totalQuizzes = quizzes.length;
  const progressPct = (completedCount / totalQuizzes) * 100;

  return (
    <FeedShell>
      <TopBar
        title={isMe ? "Your profile" : user.displayName}
        leading={
          !isMe ? (
            <button onClick={() => { setViewingUserId(me.id); setScreen("feed"); }} aria-label="Back">
              <ArrowLeft className="h-5 w-5" style={{ color: INK }} />
            </button>
          ) : undefined
        }
      />

      {/* Hero */}
      <section className="px-4 pt-4">
        <div
          className="rounded-2xl p-4"
          style={{ background: `linear-gradient(135deg, ${NAVY_3}, ${NAVY_2})`, border: `1px solid ${BLUE}30` }}
        >
          <div className="flex items-start gap-3">
            <Avatar user={user} size={64} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-bold" style={{ color: INK }}>{user.displayName}</p>
              <p className="text-[12px]" style={{ color: MUTED }}>{user.handle}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <CivicIndexBadge score={user.civicIndex} size="md" />
                <TierPill score={user.civicIndex} />
              </div>
            </div>
            {isMe && (
              <button
                onClick={() => setScreen("onboarding")}
                aria-label="Edit outlook"
                className="rounded-full p-2"
                style={{ background: NAVY_3, color: MUTED }}
              >
                <Settings className="h-4 w-4" />
              </button>
            )}
          </div>

          <p className="mt-3 text-[13px]" style={{ color: INK }}>{user.bio}</p>

          {/* Outlook */}
          <div className="mt-3">
            <OutlookBadge outlook={user.outlook} />
          </div>

          {/* Identity tags */}
          {user.outlook.identityTags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {user.outlook.identityTags.map((t) => (
                <span key={t} className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: `${BLUE}20`, color: BLUE }}>
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Issue stances grid */}
      <section className="px-4 pt-4">
        <h3 className="mb-2 text-[10px] font-bold uppercase tracking-widest" style={{ color: MUTED }}>
          Issue stances
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {Object.entries(user.outlook.stances).map(([issue, stance]) => (
            <div key={issue} className="flex items-center justify-between rounded-lg px-2.5 py-1.5" style={{ background: NAVY_2 }}>
              <span className="text-[11px]" style={{ color: INK }}>{issue}</span>
              <span
                className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase"
                style={{ background: `${stanceColor(stance)}25`, color: stanceColor(stance) }}
              >
                {stance}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Quiz progress */}
      <section className="px-4 pt-4">
        <div className="flex items-baseline justify-between">
          <h3 className="text-[10px] font-bold uppercase tracking-widest" style={{ color: MUTED }}>
            Civic knowledge progress
          </h3>
          <span className="text-[11px] font-bold" style={{ color: GOLD }}>
            {completedCount}/{totalQuizzes} quizzes
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full" style={{ background: NAVY_3 }}>
          <div className="h-full" style={{ width: `${progressPct}%`, background: GOLD }} />
        </div>
        {isMe && (
          <button
            onClick={() => setScreen("quizzes")}
            className="mt-2 w-full rounded-xl py-2 text-[12px] font-bold"
            style={{ background: BLUE, color: "#fff" }}
          >
            {completedCount === totalQuizzes ? "Review quizzes" : "Take a quiz"}
          </button>
        )}
        <div className="mt-2 grid grid-cols-5 gap-1">
          {quizzes.map((q) => {
            const done = user.completedQuizIds.includes(q.id);
            const perfect = user.perfectQuizIds.includes(q.id);
            return (
              <div
                key={q.id}
                className="flex flex-col items-center gap-0.5 rounded-lg py-2 text-center"
                style={{ background: done ? `${GOLD}15` : NAVY_2, border: `1px solid ${done ? GOLD : "transparent"}40` }}
                title={q.title}
              >
                <span className="text-base">{q.emoji}</span>
                <span className="text-[8px]" style={{ color: perfect ? GOLD : done ? INK : MUTED }}>
                  {perfect ? "★" : done ? "✓" : "—"}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Posts */}
      <section className="px-4 pb-2 pt-4">
        <h3 className="mb-2 text-[10px] font-bold uppercase tracking-widest" style={{ color: MUTED }}>
          Posts ({userPosts.length})
        </h3>
        <div className="space-y-3">
          {userPosts.length === 0 ? (
            <div className="rounded-xl p-6 text-center text-[12px]" style={{ background: NAVY_2, color: MUTED }}>
              No posts yet.
            </div>
          ) : (
            userPosts.map((p) => <PostCard key={p.id} post={p} />)
          )}
        </div>
      </section>

      {/* Legal */}
      <section className="px-4 pb-6 pt-2 text-center">
        <div className="flex items-center justify-center gap-3 text-[11px]" style={{ color: MUTED }}>
          <a href="/terms" target="_blank" rel="noreferrer" className="underline">Terms</a>
          <span>·</span>
          <a href="/privacy" target="_blank" rel="noreferrer" className="underline">Privacy</a>
        </div>
        <p className="mt-1 text-[10px]" style={{ color: MUTED }}>
          © 2026 Brillionaire Ventures. CivIQ™ is a trademark of Brillionaire Ventures.
        </p>
      </section>
    </FeedShell>
  );
};
