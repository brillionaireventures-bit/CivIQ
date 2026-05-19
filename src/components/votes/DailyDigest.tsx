import { useState } from "react";
import { Sun, X, Check } from "lucide-react";
import { dailyDigest } from "@/data/votesEnrichment";
import { getBill } from "@/data/civiq";

const STORAGE_KEY = `civiq:digest:dismissed:${dailyDigest.date}`;

export const DailyDigest = () => {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof sessionStorage === "undefined") return false;
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  });
  const [expanded, setExpanded] = useState(false);

  if (dismissed) return null;

  const dateLabel = new Date(dailyDigest.date + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  return (
    <article className="rounded-2xl border border-accent/40 bg-gradient-to-br from-accent/10 to-card p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-accent/20 text-accent-foreground">
            <Sun className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-accent-foreground/80">
              Yesterday in Congress
            </p>
            <p className="text-xs font-semibold">{dateLabel}</p>
          </div>
        </div>
        <button
          onClick={dismiss}
          aria-label="Dismiss"
          className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-sm font-semibold">
        {dailyDigest.items.length} votes cast affecting Georgia
      </p>

      <ul className="mt-2 space-y-1.5">
        {dailyDigest.items.slice(0, expanded ? undefined : 3).map((it) => {
          const bill = getBill(it.billId);
          if (!bill) return null;
          return (
            <li key={it.billId} className="flex items-center gap-2 text-xs">
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                  it.passed ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
                }`}
              >
                {it.passed ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
              </span>
              <span className="flex-1 truncate">{bill.title}</span>
              <span
                className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-bold ${
                  it.passed
                    ? "border-success/30 bg-success/10 text-success"
                    : "border-destructive/30 bg-destructive/10 text-destructive"
                }`}
              >
                {it.passed ? "PASSED" : "FAILED"}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-3 text-[11px] text-muted-foreground">
        Your reps voted with your interests on{" "}
        <span className="font-semibold text-foreground">
          {dailyDigest.alignmentWith} of {dailyDigest.alignmentOf}
        </span>{" "}
        bills.
      </p>

      <button
        onClick={() => setExpanded((e) => !e)}
        className="mt-2 w-full rounded-full border border-border bg-background py-1.5 text-[11px] font-semibold hover:border-accent/60 hover:text-accent"
      >
        {expanded ? "Hide breakdown" : "See full breakdown"}
      </button>
    </article>
  );
};
