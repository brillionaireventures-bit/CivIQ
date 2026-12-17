import { useEffect, useState } from "react";
import {
  getSponsoredBills,
  getBillTitle,
  getPlainBillSummary,
  type PlainBillSummary,
  type SponsoredBill,
} from "@/services/congressService";
import { FileText } from "lucide-react";

interface Props {
  bioguideId: string | null;
}

interface Resolved extends SponsoredBill {
  resolved: boolean;
}

export const SponsoredBillsList = ({ bioguideId }: Props) => {
  const [items, setItems] = useState<Resolved[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!bioguideId) {
      setItems([]);
      return;
    }
    setItems(null);
    (async () => {
      const bills = await getSponsoredBills(bioguideId);
      if (cancelled) return;
      // Seed with known-good titles; mark missing as unresolved.
      const seeded: Resolved[] = bills.map((b) => ({ ...b, resolved: !!b.title }));
      setItems(seeded);
      // Resolve missing titles in parallel.
      await Promise.all(
        seeded.map(async (b, i) => {
          if (b.resolved) return;
          if (!b.congress || !b.type || !b.number) return;
          const title = await getBillTitle(b.congress, b.type, String(b.number));
          if (cancelled) return;
          setItems((prev) => {
            if (!prev) return prev;
            const next = [...prev];
            if (title) next[i] = { ...next[i], title, resolved: true };
            else next[i] = { ...next[i], resolved: true }; // give up; will be filtered out
            return next;
          });
        }),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [bioguideId]);

  if (items === null) {
    return (
      <ul className="mt-2 space-y-2">
        {[0, 1, 2].map((i) => (
          <li key={i} className="h-12 animate-pulse rounded-lg bg-muted/50" />
        ))}
      </ul>
    );
  }

  const visible = items.filter((b) => b.title && b.title.trim().length > 0);
  if (visible.length === 0) {
    return (
      <p className="mt-2 rounded-lg border border-dashed border-border bg-muted/30 p-3 text-xs text-muted-foreground">
        No sponsored bills available.
      </p>
    );
  }

  return (
    <ul className="mt-2 space-y-2">
      {visible.map((b) => (
        <li
          key={b.id}
          className="flex items-start gap-2 rounded-lg border border-border/60 bg-card p-2"
        >
          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold leading-tight">{b.title}</p>
            {b.type && b.number && (
              <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                {b.type} {b.number}
                {b.introduced ? ` · introduced ${b.introduced}` : ""}
              </p>
            )}
            {b.congress && b.type && b.number && <PlainEnglish bill={b} />}
          </div>
        </li>
      ))}
    </ul>
  );
};

const PlainEnglish = ({ bill }: { bill: SponsoredBill }) => {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<PlainBillSummary | null>(null);

  const load = async () => {
    if (!bill.congress || !bill.type || !bill.number) return;
    setState("loading");
    const r = await getPlainBillSummary({
      congress: bill.congress,
      type: bill.type,
      number: String(bill.number),
      title: bill.title,
    });
    setResult(r);
    setState(r ? "done" : "error");
  };

  if (state === "idle") {
    return (
      <button
        type="button"
        onClick={load}
        className="mt-1 text-[11px] font-medium text-accent underline-offset-2 hover:underline"
      >
        Explain in plain English
      </button>
    );
  }
  if (state === "loading") {
    return <p className="mt-1 text-[11px] text-muted-foreground">Writing a plain-English summary…</p>;
  }
  if (state === "error" || !result) {
    return <p className="mt-1 text-[11px] text-muted-foreground">A plain-English summary isn't available right now.</p>;
  }
  return (
    <div className="mt-1 space-y-1">
      <p className="text-[11px] leading-snug text-foreground/90">{result.summary}</p>
      {result.topics.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {result.topics.map((t) => (
            <span key={t} className="rounded-full bg-muted px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-muted-foreground">
              {t}
            </span>
          ))}
        </div>
      )}
      <p className="text-[9px] italic text-muted-foreground">AI summary. Check the full bill before citing.</p>
    </div>
  );
};
