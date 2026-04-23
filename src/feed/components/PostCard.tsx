import { ChevronUp, ChevronDown, MessageCircle, Share2, Flag, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useAllUsers, useFeed } from "../FeedContext";
import { formatTimeAgo, type Post } from "../data";
import { Avatar, BLUE, CivicIndexBadge, GOLD, INK, MUTED, NAVY_2, NAVY_3, OutlookBadge, TierPill } from "./Badges";

export const VoteContextCard = ({ ctx }: { ctx: NonNullable<Post["voteContext"]> }) => {
  const resultColor = ctx.result === "Passed" ? "#3DC78A" : ctx.result === "Failed" ? "#E0653D" : GOLD;
  const positionColor = ctx.repPosition === "Yea" ? "#3DC78A" : ctx.repPosition === "Nay" ? "#E0653D" : GOLD;
  return (
    <div
      className="mt-2 overflow-hidden rounded-xl border"
      style={{ borderColor: `${BLUE}40`, background: `${NAVY_3}` }}
    >
      <div className="flex items-center justify-between px-3 py-1.5" style={{ background: `${BLUE}14` }}>
        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: BLUE }}>
          📜 Vote attached
        </span>
        <span className="text-[10px] font-bold" style={{ color: resultColor }}>
          {ctx.result}
        </span>
      </div>
      <div className="px-3 py-2">
        <p className="text-[10px] font-bold" style={{ color: MUTED }}>{ctx.billNumber}</p>
        <p className="text-[12px] font-semibold leading-tight" style={{ color: INK }}>{ctx.billTitle}</p>
        <div className="mt-1.5 flex items-center gap-1.5 text-[10px]" style={{ color: MUTED }}>
          <span>{ctx.repName} voted</span>
          <span className="rounded px-1.5 py-0.5 font-bold" style={{ background: `${positionColor}20`, color: positionColor }}>
            {ctx.repPosition}
          </span>
        </div>
      </div>
    </div>
  );
};

export const PostCard = ({ post }: { post: Post }) => {
  const { toggleAgree, toggleDisagree, flagPost, addReply, agreedPostIds, disagreedPostIds, flaggedPostIds } = useFeed();
  const allUsers = useAllUsers();
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState("");
  const author = allUsers.find((u) => u.id === post.authorId);
  if (!author) return null;

  const agreed = agreedPostIds.includes(post.id);
  const disagreed = disagreedPostIds.includes(post.id);
  const flagged = flaggedPostIds.includes(post.id);
  const flaggedHigh = post.flagCount >= 3;

  return (
    <article
      className="rounded-2xl border p-3"
      style={{ borderColor: `${BLUE}1f`, background: NAVY_2 }}
    >
      {flaggedHigh && (
        <div
          className="mb-2 flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold"
          style={{ background: `${GOLD}20`, color: GOLD }}
        >
          <AlertTriangle className="h-3 w-3" />
          Flagged by community — verify context before sharing
        </div>
      )}
      <header className="flex items-start gap-2.5">
        <Avatar user={author} size={40} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold" style={{ color: INK }}>{author.displayName}</span>
            <CivicIndexBadge score={author.civicIndex} size="xs" />
          </div>
          <div className="flex items-center gap-1.5 text-[11px]" style={{ color: MUTED }}>
            <span>{author.handle}</span>
            <span>·</span>
            <span>{formatTimeAgo(post.postedAt)}</span>
          </div>
          <div className="mt-1">
            <OutlookBadge outlook={author.outlook} compact />
          </div>
        </div>
      </header>

      <p className="mt-2 whitespace-pre-wrap text-[14px] leading-snug" style={{ color: INK }}>
        {post.text}
      </p>

      {post.voteContext && <VoteContextCard ctx={post.voteContext} />}

      <footer className="mt-2.5 flex items-center justify-between">
        <button
          onClick={() => toggleAgree(post.id)}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold transition"
          style={{
            background: agreed ? `${BLUE}30` : "transparent",
            color: agreed ? BLUE : MUTED,
          }}
        >
          <ChevronUp className="h-3.5 w-3.5" /> {post.agrees}
        </button>
        <button
          onClick={() => toggleDisagree(post.id)}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold transition"
          style={{
            background: disagreed ? "#E0653D30" : "transparent",
            color: disagreed ? "#E0653D" : MUTED,
          }}
        >
          <ChevronDown className="h-3.5 w-3.5" /> {post.disagrees}
        </button>
        <button
          onClick={() => setShowReplies((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold transition"
          style={{ color: MUTED }}
        >
          <MessageCircle className="h-3.5 w-3.5" /> {post.replies.length}
        </button>
        <button
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold"
          style={{ color: MUTED }}
        >
          <Share2 className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => !flagged && flagPost(post.id)}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold"
          style={{ color: flagged ? GOLD : MUTED }}
          title={flagged ? "You flagged this" : "Flag as missing context or misleading"}
        >
          <Flag className="h-3.5 w-3.5" />
        </button>
      </footer>

      {showReplies && (
        <div className="mt-3 space-y-2 border-t pt-3" style={{ borderColor: `${BLUE}20` }}>
          {post.replies.map((r) => {
            const ru = allUsers.find((u) => u.id === r.authorId);
            if (!ru) return null;
            return (
              <div key={r.id} className="flex gap-2">
                <Avatar user={ru} size={28} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="font-semibold" style={{ color: INK }}>{ru.displayName}</span>
                    <CivicIndexBadge score={ru.civicIndex} size="xs" />
                    <span style={{ color: MUTED }}>· {formatTimeAgo(r.postedAt)}</span>
                  </div>
                  <p className="text-[12px]" style={{ color: INK }}>{r.text}</p>
                </div>
              </div>
            );
          })}
          <div className="flex gap-2">
            <input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Reply with context…"
              maxLength={280}
              className="flex-1 rounded-full border px-3 py-1.5 text-[12px] outline-none"
              style={{ borderColor: `${BLUE}40`, background: NAVY_3, color: INK }}
            />
            <button
              onClick={() => {
                if (replyText.trim()) {
                  addReply(post.id, replyText.trim());
                  setReplyText("");
                }
              }}
              className="rounded-full px-3 text-[11px] font-bold"
              style={{ background: BLUE, color: "#fff" }}
            >
              Reply
            </button>
          </div>
        </div>
      )}
    </article>
  );
};
