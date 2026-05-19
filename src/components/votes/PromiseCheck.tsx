import { AlertTriangle, Check, X } from "lucide-react";
import { campaignPromises } from "@/data/votesEnrichment";
import { getRep, votes as allVotes } from "@/data/civiq";

interface Props {
  repId: string;
  billId: string;
}

function repVoteOn(repId: string, billId: string): "Yea" | "Nay" | "Present" | null {
  const v = allVotes.find((x) => x.repId === repId && x.billId === billId);
  return v?.position ?? null;
}

// Heuristic: Yea = kept, Nay = broke, Present/null = mixed.
function kept(position: "Yea" | "Nay" | "Present" | null): "kept" | "broke" | "mixed" {
  if (position === "Yea") return "kept";
  if (position === "Nay") return "broke";
  return "mixed";
}

export const PromiseCheck = ({ repId, billId }: Props) => {
  const rep = getRep(repId);
  const promises = campaignPromises[repId] ?? [];
  const matching = promises.filter((p) => p.relatedBillIds.includes(billId));
  if (!rep || matching.length === 0) return null;

  // Aggregate score across all promises
  let keptCount = 0;
  let totalCount = 0;
  for (const p of promises) {
    for (const bId of p.relatedBillIds) {
      totalCount++;
      if (kept(repVoteOn(repId, bId)) === "kept") keptCount++;
    }
  }

  return (
    <section className="rounded-2xl border border-accent/30 bg-accent/5 p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-accent-foreground/80">
        <AlertTriangle className="h-3.5 w-3.5" /> Campaign promise check
      </div>
      <ul className="mt-2 space-y-2">
        {matching.map((p, i) => {
          const result = kept(repVoteOn(repId, billId));
          return (
            <li key={i} className="rounded-xl bg-background p-2.5">
              <p className="text-[11px] text-muted-foreground">
                {rep.name.split(" ").slice(-1)[0]} campaigned on:
              </p>
              <p className="mt-0.5 text-sm font-semibold italic">"{p.promise}"</p>
              <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold">
                {result === "kept" ? (
                  <span className="inline-flex items-center gap-1 text-success">
                    <Check className="h-3 w-3" /> Kept promise
                  </span>
                ) : result === "broke" ? (
                  <span className="inline-flex items-center gap-1 text-destructive">
                    <X className="h-3 w-3" /> Broke promise
                  </span>
                ) : (
                  <span className="text-muted-foreground">— Mixed</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[11px] font-semibold text-muted-foreground">
        Promise tracking score: <span className="text-foreground">{keptCount} of {totalCount} kept</span>
      </p>
    </section>
  );
};
