import { ChevronRight } from "lucide-react";
import { useDemo } from "../../DemoContext";
import { partyBgClass, partyName, type Bill, type Representative, type Vote } from "@/data/civiq";

interface Props {
  vote: Vote;
  bill: Bill;
  rep: Representative;
}

export const VoteCard = ({ vote, bill, rep }: Props) => {
  const { openRepIQ } = useDemo();
  const isYea = vote.position === "Yea";
  const isNay = vote.position === "Nay";
  const open = () =>
    openRepIQ({
      name: rep.name,
      photo: rep.photo,
      party: rep.party,
      chamber: rep.chamber,
      state: rep.state,
      district: rep.district,
      demoRepId: rep.id,
    });
  return (
    <button
      onClick={open}
      className="block w-full rounded-2xl border border-border bg-card p-4 text-left transition hover:border-accent/40"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
          <span className="rounded-full bg-secondary/15 px-2 py-0.5 text-secondary">VOTE</span>
          <span className="text-muted-foreground">{new Date(vote.date).toLocaleDateString()}</span>
        </div>
        <span className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${partyBgClass(rep.party)}`}>
          {partyName(rep.party)}
        </span>
      </div>

      <p className="mt-2 text-sm font-semibold">{rep.name}</p>

      <div className="mt-3 flex items-center gap-3">
        <span
          className={`rounded-xl px-4 py-2 font-display text-2xl font-bold ${
            isYea
              ? "bg-success/15 text-success"
              : isNay
                ? "bg-destructive/15 text-destructive"
                : "bg-accent/15 text-accent-foreground"
          }`}
        >
          {vote.position}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{bill.number}</p>
          <p className="truncate text-xs text-muted-foreground">{bill.title}</p>
        </div>
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{bill.summary}</p>

      <div className="mt-3 flex items-center justify-end text-xs font-semibold text-accent">
        View Full Vote <ChevronRight className="ml-0.5 h-3.5 w-3.5" />
      </div>
    </button>
  );
};
