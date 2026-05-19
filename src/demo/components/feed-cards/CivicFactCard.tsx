import { Sparkles, ArrowRight } from "lucide-react";
import { useDemo } from "../../DemoContext";

export interface CivicFact {
  id: string;
  stat: string;
  context: string;
  quiz?: boolean;
}

export const CivicFactCard = ({ fact }: { fact: CivicFact }) => {
  const { setTab } = useDemo();
  return (
    <div className="rounded-2xl border border-accent/40 bg-accent/5 p-4">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-accent">
        <Sparkles className="h-3 w-3" /> Civic Fact
      </div>
      <p className="mt-2 font-display text-xl font-bold leading-snug">{fact.stat}</p>
      <p className="mt-1.5 text-sm text-muted-foreground">{fact.context}</p>
      {fact.quiz && (
        <button
          onClick={() => setTab("library")}
          className="mt-3 inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground"
        >
          Take the Quiz <ArrowRight className="h-3 w-3" />
        </button>
      )}
    </div>
  );
};
