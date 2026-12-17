import { useEffect, useMemo, useState } from "react";
import { getRepFloorVotes, type LiveFloorVote } from "@/services/votesService";
import { RepVoteRow } from "@/components/repiq/RepVoteRow";

type Filter = "all" | "yea" | "nay" | "missed";

const kindOf = (p: string | null): Exclude<Filter, "all"> => {
  const s = (p ?? "").toLowerCase();
  if (s === "yea" || s === "yes" || s === "aye") return "yea";
  if (s === "nay" || s === "no") return "nay";
  return "missed";
};

const META: Record<Exclude<Filter, "all">, { label: string; cls: string; bar: string }> = {
  yea: { label: "Yea", cls: "text-success", bar: "bg-success" },
  nay: { label: "Nay", cls: "text-destructive", bar: "bg-destructive" },
  missed: { label: "Missed / present", cls: "text-muted-foreground", bar: "bg-muted-foreground/40" },
};

export const RepVotesList = ({ bioguideId }: { bioguideId: string }) => {
  const [votes, setVotes] = useState<LiveFloorVote[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    let active = true;
    setVotes(null);
    setFilter("all");
    getRepFloorVotes(bioguideId).then((v) => active && setVotes(v));
    return () => {
      active = false;
    };
  }, [bioguideId]);

  const counts = useMemo(() => {
    const c = { yea: 0, nay: 0, missed: 0 };
    for (const v of votes ?? []) c[kindOf(v.position)]++;
    return c;
  }, [votes]);

  if (votes === null) {
    return (
      <div className="space-y-2">
        <p className="text-[11px] text-muted-foreground">Loading recent roll-call votes…</p>
        <ul className="space-y-2">
          {[0, 1, 2].map((i) => (
            <li key={i} className="h-12 animate-pulse rounded-lg bg-muted/50" />
          ))}
        </ul>
      </div>
    );
  }
  if (votes.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-muted/30 p-3 text-xs text-muted-foreground">
        We couldn't load recent floor votes for this member right now. Try again in a little while.
      </p>
    );
  }

  const shown = filter === "all" ? votes : votes.filter((v) => kindOf(v.position) === filter);
  const total = votes.length;

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-border/60 bg-card p-3">
        <p className="text-[11px] text-muted-foreground">
          Their last <b className="text-foreground">{total}</b> recorded floor votes
        </p>
        <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-muted/40">
          {(["yea", "nay", "missed"] as const).map((k) =>
            counts[k] ? (
              <button
                key={k}
                type="button"
                title={`${META[k].label}: ${counts[k]}`}
                onClick={() => setFilter(filter === k ? "all" : k)}
                className={`h-full transition-all duration-700 ${META[k].bar} ${filter !== "all" && filter !== k ? "opacity-30" : ""}`}
                style={{ width: `${(counts[k] / total) * 100}%` }}
              />
            ) : null,
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(["all", "yea", "nay", "missed"] as const).map((k) => {
            const n = k === "all" ? total : counts[k];
            if (k !== "all" && n === 0) return null;
            const on = filter === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                aria-pressed={on}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  on ? "border-foreground bg-foreground text-background" : "border-border bg-background hover:bg-muted"
                }`}
              >
                {k === "all" ? "All" : META[k].label} <span className="tabular-nums opacity-70">{n}</span>
              </button>
            );
          })}
        </div>
      </div>
      <ul className="space-y-2">
        {shown.map((v) => (
          <RepVoteRow key={v.id} vote={v} />
        ))}
      </ul>
    </div>
  );
};
