import { useState } from "react";
import { Link2, Bell, ArrowRight } from "lucide-react";
import { relatedBills } from "@/data/votesEnrichment";

export const RippleEffect = ({ billId }: { billId: string }) => {
  const items = relatedBills[billId] ?? [];
  const [tracked, setTracked] = useState<Record<string, boolean>>({});
  if (items.length === 0) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        <Link2 className="h-3.5 w-3.5" /> Related votes
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">This vote is connected to:</p>
      <ul className="mt-2 space-y-2">
        {items.map((it, i) => {
          const key = it.billId ?? `r-${i}`;
          const isTracked = tracked[key];
          return (
            <li key={key} className="rounded-xl border border-border/60 bg-background p-2.5">
              <p className="text-sm font-semibold leading-tight flex items-center gap-1">
                <ArrowRight className="h-3.5 w-3.5 text-accent" /> {it.title}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{it.note}</p>
              <button
                onClick={() => setTracked((p) => ({ ...p, [key]: !p[key] }))}
                className={`mt-1.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  isTracked
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border text-foreground hover:border-accent/60 hover:text-accent"
                }`}
              >
                <Bell className="h-3 w-3" />
                {it.status === "scheduled"
                  ? isTracked
                    ? "Tracking this bill"
                    : "Track this bill"
                  : "See how your rep voted"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
