import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Check, Bell } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { bills } from "@/data/civiq";

interface Upcoming {
  id: string;
  number: string;
  title: string;
  scheduledDate: string; // ISO
  category?: string;
}

export const ScheduledVotesCarousel = () => {
  const upcoming: Upcoming[] = useMemo(() => {
    const now = Date.now();
    return bills
      .filter((b) => b.status === "Pending" || new Date(b.date).getTime() >= now)
      .map((b) => ({
        id: b.id,
        number: b.number,
        title: b.title,
        scheduledDate: b.date,
        category: b.category,
      }))
      .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  }, []);

  const [tracked, setTracked] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<Set<string>>(new Set());
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Load existing tracked rows for signed-in user.
  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      const { data } = await supabase
        .from("tracked_votes")
        .select("bill_id")
        .eq("user_id", auth.user.id);
      if (data) setTracked(new Set(data.map((r: any) => r.bill_id as string)));
    })();
  }, []);

  const handleTrack = async (b: Upcoming) => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      toast.error("Sign in to track votes");
      return;
    }
    setPending((p) => new Set(p).add(b.id));
    if (tracked.has(b.id)) {
      const { error } = await supabase
        .from("tracked_votes")
        .delete()
        .eq("user_id", auth.user.id)
        .eq("bill_id", b.id);
      setPending((p) => {
        const n = new Set(p);
        n.delete(b.id);
        return n;
      });
      if (error) return toast.error("Couldn't untrack — try again");
      setTracked((t) => {
        const n = new Set(t);
        n.delete(b.id);
        return n;
      });
      toast(`Untracked ${b.number}`);
      return;
    }
    const { error } = await supabase.from("tracked_votes").insert({
      user_id: auth.user.id,
      bill_id: b.id,
      bill_number: b.number,
      bill_title: b.title,
      scheduled_date: b.scheduledDate,
    });
    setPending((p) => {
      const n = new Set(p);
      n.delete(b.id);
      return n;
    });
    if (error) return toast.error("Couldn't track — try again");
    setTracked((t) => new Set(t).add(b.id));
    toast.success(`Tracking ${b.number}`);
  };

  const scroll = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + 12 : 260;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  if (upcoming.length === 0) return null;

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Scheduled votes
        </h3>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Previous"
            className="grid h-7 w-7 place-items-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Next"
            className="grid h-7 w-7 place-items-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        ref={scrollerRef}
        className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {upcoming.map((b) => {
          const isTracked = tracked.has(b.id);
          const isBusy = pending.has(b.id);
          const date = new Date(b.scheduledDate);
          return (
            <article
              key={b.id}
              data-card
              className="w-[78%] shrink-0 snap-start rounded-xl border border-border/60 bg-card p-3"
            >
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {b.number}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">
                {b.title}
              </p>
              <button
                type="button"
                onClick={() => handleTrack(b)}
                disabled={isBusy}
                className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  isTracked
                    ? "bg-foreground text-background"
                    : "border border-border bg-card text-foreground hover:bg-muted"
                } ${isBusy ? "opacity-60" : ""}`}
              >
                {isTracked ? <Check className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
                {isTracked ? "Tracking" : "Track"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
};
