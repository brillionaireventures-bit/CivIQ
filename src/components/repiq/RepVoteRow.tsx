import { useEffect, useState } from "react";
import { Check, X, ChevronDown, ChevronUp, ExternalLink, ThumbsUp, ThumbsDown, Heart, MessageCircle, Send } from "lucide-react";
import type { LiveFloorVote } from "@/services/votesService";
import {
  getReactionState,
  toggleReaction,
  getComments,
  postComment,
  type BillReactionState,
  type BillComment,
  type ReactionKind,
} from "@/services/billEngagementService";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  vote: LiveFloorVote;
}

const positionStyle = (p: string | null) => {
  if (p === "Yea" || p === "Yes" || p === "Aye")
    return { cls: "bg-success/15 text-success", icon: <Check className="h-3 w-3" />, label: "YEA" };
  if (p === "Nay" || p === "No")
    return { cls: "bg-destructive/15 text-destructive", icon: <X className="h-3 w-3" />, label: "NAY" };
  return { cls: "bg-muted text-muted-foreground", icon: <span className="text-[8px] font-bold">•</span>, label: (p ?? "—").toUpperCase() };
};

const fmtDate = (s: string | null) => {
  if (!s) return "";
  try {
    return new Date(s).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "";
  }
};

const reactionMeta: { kind: ReactionKind; label: string; Icon: typeof ThumbsUp }[] = [
  { kind: "agree", label: "Agree", Icon: ThumbsUp },
  { kind: "disagree", label: "Disagree", Icon: ThumbsDown },
  { kind: "like", label: "Like", Icon: Heart },
];

export const RepVoteRow = ({ vote }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const [reactions, setReactions] = useState<BillReactionState | null>(null);
  const [comments, setComments] = useState<BillComment[] | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const pos = positionStyle(vote.position);
  const billId = vote.billId;

  // Load reactions + subscribe to realtime once expanded.
  useEffect(() => {
    if (!expanded) return;
    let active = true;
    getReactionState(billId).then((r) => active && setReactions(r));
    getComments(billId).then((c) => active && setComments(c));
    const channel = supabase
      .channel(`bill-${billId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "bill_reactions", filter: `bill_id=eq.${billId}` }, () => {
        getReactionState(billId).then((r) => active && setReactions(r));
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "bill_comments", filter: `bill_id=eq.${billId}` }, (payload) => {
        if (!active) return;
        setComments((prev) => [payload.new as BillComment, ...(prev ?? [])]);
      })
      .subscribe();
    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [expanded, billId]);

  const handleReact = async (kind: ReactionKind) => {
    // Optimistic
    setReactions((r) => {
      if (!r) return r;
      const mine = { ...r.mine, [kind]: !r.mine[kind] };
      const counts = { ...r.counts, [kind]: r.counts[kind] + (mine[kind] ? 1 : -1) };
      return { mine, counts };
    });
    await toggleReaction(billId, kind);
  };

  const handleSubmitComment = async () => {
    if (!commentDraft.trim() || submitting) return;
    setSubmitting(true);
    const c = await postComment(billId, commentDraft);
    if (c) {
      setCommentDraft("");
      // Realtime will append; insert locally too in case channel race.
      setComments((prev) => (prev?.some((p) => p.id === c.id) ? prev : [c, ...(prev ?? [])]));
    }
    setSubmitting(false);
  };

  const congressGovUrl =
    vote.congress && vote.billNumber
      ? `https://www.congress.gov/bill/${vote.congress}th-congress/${
          /^s/i.test(vote.billNumber) ? "senate-bill" : "house-bill"
        }/${vote.billNumber.replace(/\D/g, "")}`
      : null;

  return (
    <li className="overflow-hidden rounded-lg border border-border/60 bg-card">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-start gap-2 p-2 text-left transition hover:bg-muted/40"
        aria-expanded={expanded}
      >
        <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${pos.cls}`}>
          {pos.icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold leading-tight">
            <span className="font-bold">{pos.label}</span>
            {vote.billNumber ? <span className="text-muted-foreground"> · {vote.billNumber}</span> : null}
            {vote.billTitle ? ` — ${vote.billTitle}` : ""}
          </p>
          <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
            {fmtDate(vote.voteDate)}
            {vote.category ? ` · ${vote.category}` : ""}
            {vote.result ? ` · ${vote.result}` : ""}
          </p>
        </div>
        {expanded ? (
          <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="border-t border-border/60 bg-background/40 p-3 space-y-3">
          {vote.billSummary && (
            <p className="text-[11px] leading-relaxed text-muted-foreground">{vote.billSummary}</p>
          )}

          {(vote.yeaCount != null || vote.nayCount != null) && (
            <div className="flex gap-2 text-[10px] font-semibold uppercase tracking-wider">
              {vote.yeaCount != null && (
                <span className="rounded-full bg-success/15 px-2 py-0.5 text-success">
                  Yea {vote.yeaCount}
                </span>
              )}
              {vote.nayCount != null && (
                <span className="rounded-full bg-destructive/15 px-2 py-0.5 text-destructive">
                  Nay {vote.nayCount}
                </span>
              )}
            </div>
          )}

          {congressGovUrl && (
            <a
              href={congressGovUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
            >
              View full bill on Congress.gov <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {/* Reactions */}
          <div className="flex flex-wrap items-center gap-1.5">
            {reactionMeta.map(({ kind, label, Icon }) => {
              const mine = reactions?.mine[kind];
              const count = reactions?.counts[kind] ?? 0;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => handleReact(kind)}
                  aria-pressed={mine}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-semibold transition ${
                    mine
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className={`h-3 w-3 ${mine && kind === "like" ? "fill-current" : ""}`} />
                  {label}
                  {count > 0 && <span className="tabular-nums">· {count}</span>}
                </button>
              );
            })}
            <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-muted-foreground">
              <MessageCircle className="h-3 w-3" /> {comments?.length ?? 0}
            </span>
          </div>

          {/* Comments */}
          <div className="space-y-2">
            <div className="flex items-end gap-2">
              <textarea
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                placeholder="Share your take…"
                maxLength={2000}
                rows={2}
                className="flex-1 resize-none rounded-lg border border-border bg-background p-2 text-xs"
              />
              <button
                type="button"
                onClick={handleSubmitComment}
                disabled={submitting || !commentDraft.trim()}
                className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-2 text-[11px] font-semibold text-primary-foreground disabled:opacity-50"
              >
                <Send className="h-3 w-3" />
                Post
              </button>
            </div>
            {comments && comments.length > 0 && (
              <ul className="space-y-1.5">
                {comments.slice(0, 8).map((c) => (
                  <li key={c.id} className="rounded-lg border border-border/40 bg-card p-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {c.author_name || "Anonymous"} · {fmtDate(c.created_at)}
                    </p>
                    <p className="mt-0.5 whitespace-pre-wrap text-xs leading-snug">{c.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </li>
  );
};
