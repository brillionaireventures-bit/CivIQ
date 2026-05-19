import { BarChart3, Check, X } from "lucide-react";
import {
  getRep,
  getBill,
  getVotesForRep,
  type BillCategory,
} from "@/data/civiq";

interface Props {
  repId: string;
  category: BillCategory;
}

export const RepVotingPattern = ({ repId, category }: Props) => {
  const rep = getRep(repId);
  if (!rep) return null;
  const all = getVotesForRep(repId)
    .filter((v) => v.bill.category === category)
    .slice(0, 5);
  if (all.length === 0) return null;

  const n = all.length;
  const withParty = Math.round((1 - rep.bipartisanScore / 100) * n);
  const bipartisan = n - withParty;

  return (
    <section className="rounded-2xl border border-border bg-card p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        <BarChart3 className="h-3.5 w-3.5" />
        {rep.name.split(" ").slice(-1)[0]} on {category}
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">Last {n} votes on {category.toLowerCase()} bills</p>
      <ul className="mt-2 space-y-1.5">
        {all.map((v) => {
          const bill = getBill(v.billId);
          const yea = v.position === "Yea";
          return (
            <li key={v.id} className="flex items-center gap-2 text-xs">
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                  yea ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
                }`}
              >
                {yea ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
              </span>
              <span className={`text-[10px] font-bold w-8 ${yea ? "text-success" : "text-destructive"}`}>
                {v.position.toUpperCase()}
              </span>
              <span className="truncate">{bill?.title}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
        <Stat label="With party" value={`${withParty} of ${n}`} />
        <Stat label="Bipartisan" value={`${bipartisan} of ${n}`} />
      </div>
    </section>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg bg-muted/50 px-2 py-1.5">
    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
    <p className="font-display text-sm font-bold">{value}</p>
  </div>
);
