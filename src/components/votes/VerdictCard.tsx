import { useEffect, useState } from "react";
import { Share2, Bell, Users } from "lucide-react";
import type { Bill, Representative, Vote } from "@/data/civiq";
import { tallies } from "@/data/votesEnrichment";
import { useDemo } from "@/demo/DemoContext";

interface Props {
  vote: Vote;
  bill: Bill;
  rep: Representative;
  variant?: "feed" | "detail";
}

const positionPill: Record<Vote["position"], string> = {
  Yea: "bg-success/15 text-success border-success/30",
  Nay: "bg-destructive/15 text-destructive border-destructive/30",
  Present: "bg-accent/20 text-accent-foreground border-accent/40",
};

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3_600_000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

export const VerdictCard = ({ vote, bill, rep }: Props) => {
  const { trackedRepIds, toggleTrack, openRepIQ } = useDemo();
  const tally = tallies[bill.id];
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const total = tally ? tally.yea + tally.nay : 0;
  const yeaPct = total ? (tally!.yea / total) * 100 : 0;
  const nayPct = total ? (tally!.nay / total) * 100 : 0;

  const verdict =
    bill.status === "Passed"
      ? { label: "PASSED", icon: "✓", cls: "bg-success/15 text-success border-success/30" }
      : bill.status === "Failed"
      ? { label: "FAILED", icon: "✗", cls: "bg-destructive/15 text-destructive border-destructive/30" }
      : { label: "PENDING", icon: "⏳", cls: "bg-accent/15 text-accent-foreground border-accent/30" };

  const openRep = () =>
    openRepIQ({
      name: rep.name,
      photo: rep.photo,
      party: rep.party,
      chamber: rep.chamber,
      state: rep.state,
      district: rep.district,
      demoRepId: rep.id,
    });

  const share = async () => {
    const text = `${rep.name} voted ${vote.position} on ${bill.title} (${bill.number}).`;
    if (typeof navigator !== "undefined" && (navigator as Navigator & { share?: (d: ShareData) => Promise<void> }).share) {
      try {
        await (navigator as Navigator & { share: (d: ShareData) => Promise<void> }).share({ title: bill.title, text });
        return;
      } catch {
        /* ignore */
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
  };

  const tracked = trackedRepIds.includes(rep.id);

  return (
    <article className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      {/* Status row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive" />
          </span>
          <span className="text-destructive">JUST VOTED</span>
          <span className="text-muted-foreground">· {relativeTime(vote.date)}</span>
        </div>
        {tally && (
          <span className="rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
            {tally.chamber}
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="mt-2 font-display text-lg font-bold leading-tight line-clamp-2">
        {bill.title}
      </h3>
      <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {bill.number} · {bill.category}
      </p>

      {/* Summary */}
      <p className="mt-2 text-sm leading-snug text-muted-foreground line-clamp-3">{bill.summary}</p>

      {/* Tally bars */}
      {tally && total > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <TallyBar label="YEA" count={tally.yea} pct={yeaPct} tone="success" animated={animated} />
          <TallyBar label="NAY" count={tally.nay} pct={nayPct} tone="destructive" animated={animated} />
        </div>
      )}

      {/* Verdict badge */}
      <div className="mt-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${verdict.cls}`}>
          <span>{verdict.icon}</span> {verdict.label}
        </span>
      </div>

      {/* Your rep voted */}
      <div className="mt-3 rounded-xl bg-muted/50 p-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Your rep voted
        </p>
        <button
          type="button"
          onClick={openRep}
          className="mt-1.5 flex w-full items-center gap-2 rounded-lg text-left transition hover:opacity-90"
        >
          <img
            src={rep.photo}
            alt={rep.name}
            className="h-8 w-8 rounded-full object-cover ring-1 ring-border"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{rep.name}</p>
            <p className="truncate text-[11px] text-muted-foreground">
              {rep.chamber} · {rep.state}
              {rep.district ? `-${rep.district}` : ""}
            </p>
          </div>
          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold ${positionPill[vote.position]}`}>
            {vote.position === "Yea" ? "✓ " : vote.position === "Nay" ? "✗ " : ""}
            {vote.position.toUpperCase()}
          </span>
        </button>
      </div>

      {/* Actions */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <ActionBtn icon={Users} label="See Who Voted" onClick={openRep} />
        <ActionBtn icon={Share2} label="Share" onClick={(e) => { e.stopPropagation(); share(); }} />
        <ActionBtn
          icon={Bell}
          label={tracked ? "Tracking" : "Track"}
          onClick={() => toggleTrack(rep.id)}
          active={tracked}
        />
      </div>
    </article>
  );
};

const TallyBar = ({
  label,
  count,
  pct,
  tone,
  animated,
}: {
  label: string;
  count: number;
  pct: number;
  tone: "success" | "destructive";
  animated: boolean;
}) => {
  const textCls = tone === "success" ? "text-success" : "text-destructive";
  const barCls = tone === "success" ? "bg-success" : "bg-destructive";
  return (
    <div className="rounded-lg border border-border bg-background p-2">
      <div className="flex items-baseline justify-between">
        <span className={`text-[10px] font-bold uppercase tracking-wider ${textCls}`}>{label}</span>
        <span className="font-display text-base font-bold tabular-nums">{count}</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full ${barCls} transition-[width] duration-700 ease-out`}
          style={{ width: animated ? `${pct}%` : "0%" }}
        />
      </div>
      <p className="mt-1 text-[10px] text-muted-foreground tabular-nums">{pct.toFixed(0)}%</p>
    </div>
  );
};

const ActionBtn = ({
  icon: Icon,
  label,
  onClick,
  active,
}: {
  icon: typeof Share2;
  label: string;
  onClick: () => void;
  active?: boolean;
}) => (
  <button
    onClick={onClick}
    className={`flex items-center justify-center gap-1 rounded-full border px-2 py-1.5 text-[11px] font-semibold transition ${
      active
        ? "border-accent bg-accent text-accent-foreground"
        : "border-border bg-background text-foreground hover:border-accent/60 hover:text-accent"
    }`}
  >
    <Icon className="h-3.5 w-3.5" />
    <span className="truncate">{label}</span>
  </button>
);
