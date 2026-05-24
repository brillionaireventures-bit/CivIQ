import { useState } from "react";
import { reactions, type ReactionCounts } from "@/data/votesEnrichment";

type Key = keyof ReactionCounts;

const OPTIONS: { key: Key; emoji: string; label: string }[] = [
  { key: "outraged", emoji: "😤", label: "Outraged" },
  { key: "disappointed", emoji: "😔", label: "Sad" },
  { key: "expected", emoji: "😐", label: "Meh" },
  { key: "approved", emoji: "👍", label: "Approve" },
  { key: "celebrating", emoji: "🎉", label: "Yes!" },
];

export const ReactionBar = ({ billId }: { billId: string }) => {
  const initial = reactions[billId] ?? {
    outraged: 0,
    disappointed: 0,
    expected: 0,
    approved: 0,
    celebrating: 0,
  };
  const [counts, setCounts] = useState<ReactionCounts>(initial);
  const [selected, setSelected] = useState<Key | null>(null);

  const pick = (k: Key) => {
    setCounts((prev) => {
      const next = { ...prev };
      if (selected) next[selected] = Math.max(0, next[selected] - 1);
      if (selected !== k) next[k] = next[k] + 1;
      return next;
    });
    setSelected((s) => (s === k ? null : k));
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        How do you feel about this vote?
      </p>
      <div className="mt-1.5 flex flex-nowrap items-stretch gap-1">
        {OPTIONS.map((o) => {
          const active = selected === o.key;
          return (
            <button
              key={o.key}
              onClick={() => pick(o.key)}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 transition ${
                active
                  ? "border-accent bg-accent text-accent-foreground scale-[1.04]"
                  : "border-border bg-background hover:border-accent/60"
              }`}
            >
              <span className="text-base leading-none">{o.emoji}</span>
              <span className="truncate text-[9px] font-semibold leading-tight">
                {o.label}
              </span>
              <span className="text-[9px] tabular-nums leading-none opacity-80">
                {counts[o.key].toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-1 text-[10px] text-muted-foreground">
        {selected ? "Thanks — your reaction was added." : "Tap to add your reaction"}
      </p>
    </section>
  );
};
