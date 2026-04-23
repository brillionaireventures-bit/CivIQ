import { ArrowLeft, Paperclip, X } from "lucide-react";
import { useState } from "react";
import { useFeed, VOTE_CONTEXT_LIBRARY, VOTE_CONTEXT_OPTIONS } from "../FeedContext";
import { TopBar, FeedShell } from "../components/Shell";
import { Avatar, BLUE, CivicIndexBadge, GOLD, INK, MUTED, NAVY_2, NAVY_3, OutlookBadge } from "../components/Badges";
import { VoteContextCard } from "../components/PostCard";

export const ComposerScreen = () => {
  const { me, addPost, setScreen } = useFeed();
  const [text, setText] = useState("");
  const [voteKey, setVoteKey] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const remaining = 280 - text.length;
  const canPost = text.trim().length > 0 && remaining >= 0;

  return (
    <FeedShell hideNav>
      <TopBar
        title="New post"
        leading={
          <button onClick={() => setScreen("feed")} aria-label="Cancel">
            <ArrowLeft className="h-5 w-5" style={{ color: INK }} />
          </button>
        }
      />

      <div className="px-4 pt-4">
        {/* Author preview */}
        <div className="flex items-start gap-2.5 rounded-xl p-3" style={{ background: NAVY_2, border: `1px solid ${BLUE}20` }}>
          <Avatar user={me} size={36} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold" style={{ color: INK }}>{me.displayName}</span>
              <CivicIndexBadge score={me.civicIndex} size="xs" />
            </div>
            <div className="mt-0.5">
              <OutlookBadge outlook={me.outlook} compact />
            </div>
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 280))}
          placeholder="Share something with context. Disagree well."
          rows={5}
          className="mt-3 w-full resize-none rounded-xl p-3 text-[14px] outline-none"
          style={{ background: NAVY_2, color: INK, border: `1px solid ${BLUE}30` }}
        />

        <div className="mt-1 flex items-center justify-between">
          <span className="text-[11px]" style={{ color: remaining < 20 ? GOLD : MUTED }}>
            {remaining} / 280
          </span>
        </div>

        {/* Attached vote */}
        {voteKey ? (
          <div className="mt-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
                Vote attached (boosted in feed)
              </p>
              <button onClick={() => setVoteKey(null)} aria-label="Remove vote context">
                <X className="h-4 w-4" style={{ color: MUTED }} />
              </button>
            </div>
            <VoteContextCard ctx={VOTE_CONTEXT_LIBRARY[voteKey]} />
          </div>
        ) : (
          <button
            onClick={() => setPicker(true)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold"
            style={{ background: `${BLUE}20`, color: BLUE }}
          >
            <Paperclip className="h-3.5 w-3.5" />
            Attach a vote (recommended)
          </button>
        )}

        <button
          onClick={() => {
            if (!canPost) return;
            addPost(text.trim(), voteKey ?? undefined);
            setScreen("feed");
          }}
          disabled={!canPost}
          className="mt-6 w-full rounded-xl py-3 text-[14px] font-bold transition disabled:opacity-40"
          style={{ background: GOLD, color: NAVY_2 }}
        >
          Post
        </button>
      </div>

      {/* Vote picker sheet */}
      {picker && (
        <div className="absolute inset-0 z-40 flex items-end" style={{ background: "#00000080" }} onClick={() => setPicker(false)}>
          <div className="w-full rounded-t-2xl p-4" style={{ background: NAVY_2 }} onClick={(e) => e.stopPropagation()}>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
              Pick a recent vote
            </p>
            <div className="space-y-2">
              {VOTE_CONTEXT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => {
                    setVoteKey(opt.key);
                    setPicker(false);
                  }}
                  className="w-full rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold"
                  style={{ background: NAVY_3, color: INK, border: `1px solid ${BLUE}30` }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setPicker(false)}
              className="mt-3 w-full rounded-xl py-2 text-[12px] font-bold"
              style={{ background: NAVY_3, color: MUTED }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </FeedShell>
  );
};
