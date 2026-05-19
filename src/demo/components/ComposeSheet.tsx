import { useState } from "react";
import { X, Paperclip } from "lucide-react";
import { useDemo } from "../DemoContext";
import { useFeed, VOTE_CONTEXT_LIBRARY, VOTE_CONTEXT_OPTIONS } from "@/feed/FeedContext";

const GOLD = "#F0A500";
const NAVY = "#0b1530";
const NAVY_2 = "#11203f";
const NAVY_3 = "#1a2c52";
const INK = "#e7ecf5";
const MUTED = "#8a98b8";
const BLUE = "#4a7fd6";

/** Bottom sheet compose — wired to FeedContext.addPost so posts land in the Feed tab. */
export const ComposeSheet = () => {
  const { composeOpen, setComposeOpen, setTab } = useDemo();
  const { addPost } = useFeed();
  const [text, setText] = useState("");
  const [voteKey, setVoteKey] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);

  const remaining = 280 - text.length;
  const canPost = text.trim().length > 0 && remaining >= 0;

  const close = () => {
    setComposeOpen(false);
    setText("");
    setVoteKey(null);
    setPicker(false);
  };

  if (!composeOpen) return null;

  return (
    <div
      className="absolute inset-0 z-[60] flex items-end"
      style={{ background: "#00000099" }}
      onClick={close}
    >
      <div
        className="w-full rounded-t-2xl p-4"
        style={{ background: NAVY, borderTop: `1px solid ${BLUE}30` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            New post
          </p>
          <button onClick={close} aria-label="Cancel">
            <X className="h-5 w-5" style={{ color: MUTED }} />
          </button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 280))}
          placeholder="Share something with context. Disagree well."
          rows={4}
          autoFocus
          className="w-full resize-none rounded-xl p-3 text-[14px] outline-none"
          style={{ background: NAVY_2, color: INK, border: `1px solid ${BLUE}30` }}
        />

        <div className="mt-1 flex items-center justify-between">
          <span className="text-[11px]" style={{ color: remaining < 20 ? GOLD : MUTED }}>
            {remaining} / 280
          </span>
          {voteKey && (
            <span className="text-[11px] font-bold" style={{ color: GOLD }}>
              {VOTE_CONTEXT_LIBRARY[voteKey].billTitle}
              <button onClick={() => setVoteKey(null)} className="ml-2" aria-label="Remove vote">
                ×
              </button>
            </span>
          )}
        </div>

        {!voteKey && (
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
            close();
            setTab("feed");
          }}
          disabled={!canPost}
          className="mt-4 w-full rounded-xl py-3 text-[14px] font-bold transition disabled:opacity-40"
          style={{ background: GOLD, color: NAVY }}
        >
          Post
        </button>

        {picker && (
          <div className="absolute inset-0 z-[70] flex items-end" style={{ background: "#00000080" }} onClick={() => setPicker(false)}>
            <div className="w-full rounded-t-2xl p-4" style={{ background: NAVY_2 }} onClick={(e) => e.stopPropagation()}>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
                Pick a recent vote
              </p>
              <div className="space-y-2">
                {VOTE_CONTEXT_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => { setVoteKey(opt.key); setPicker(false); }}
                    className="w-full rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold"
                    style={{ background: NAVY_3, color: INK, border: `1px solid ${BLUE}30` }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
