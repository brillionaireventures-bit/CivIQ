import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Bell, Phone, Globe, Mail, Twitter, Check, ChevronRight } from "lucide-react";
import { useDemo } from "../DemoContext";
import {
  bills,
  getRep,
  getVotesForRep,
  partyBgClass,
  partyName,
  representatives,
} from "@/data/civiq";
import { VerdictCard } from "@/components/votes/VerdictCard";
import { DistrictImpactCallout } from "@/components/votes/DistrictImpactCallout";
import { RepVotingPattern } from "@/components/votes/RepVotingPattern";
import { RippleEffect } from "@/components/votes/RippleEffect";
import { PromiseCheck } from "@/components/votes/PromiseCheck";
import { ReactionBar } from "@/components/votes/ReactionBar";
import { BipartisanGauge } from "@/components/votes/BipartisanGauge";
import { RelatedNewsForBill } from "@/components/votes/RelatedNewsForBill";
import { ScheduledVotesCarousel } from "@/components/votes/ScheduledVotesCarousel";
import { useRealtimeFeed } from "@/hooks/useRealtimeFeed";
import { NewContentBanner } from "@/components/live/NewContentBanner";
import { LiveIndicator } from "@/components/live/LiveIndicator";
import { MyRepsPanel } from "../components/MyRepsPanel";
import { MembersPanel } from "../components/MembersPanel";

type Section = "votes" | "reps" | "members";
const SECTION_KEY = "civiq:votes-tab-section";

interface LiveVote { id: string; created_at: string; [k: string]: any }

export const TrackScreen = () => {
  const [section, setSection] = useState<Section>(() => {
    try {
      const saved = localStorage.getItem(SECTION_KEY);
      if (saved === "votes" || saved === "reps" || saved === "members") return saved;
    } catch {}
    return "votes";
  });

  useEffect(() => {
    try {
      localStorage.setItem(SECTION_KEY, section);
    } catch {}
  }, [section]);

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-12 pb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Votes
        </p>
        <div className="mt-2 inline-flex gap-1 rounded-full border border-border/60 bg-card p-1 text-[11px]">
          {([
            ["votes", "Roll-Call Votes"],
            ["reps", "My Reps"],
            ["members", "Members"],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`rounded-full px-3 py-1 font-semibold transition ${
                section === id ? "bg-foreground text-background" : "text-muted-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {section === "votes" ? (
        <RollCallSection />
      ) : section === "reps" ? (
        <MyRepsPanel />
      ) : (
        <MembersPanel />
      )}
    </div>
  );
};

/**
 * Roll-Call section: shows either the feed (default) or the rep profile when
 * a rep is selected from the feed.
 */
const RollCallSection = () => {
  const { selectedRepId } = useDemo();
  return selectedRepId ? <RepDetailPanel /> : <RollCallFeed />;
};

/* ---------------- Default feed ---------------- */
const RollCallFeed = () => {
  const { setSelectedRepId, openRepIQ, registerScrollContainer } = useDemo();
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => registerScrollContainer("track", scrollRef), [registerScrollContainer]);

  const { items, pendingCount, applyPending, status } = useRealtimeFeed<LiveVote>({
    table: "votes_live",
    orderBy: "created_at",
    cacheKey: "votes_live",
    limit: 30,
  });

  const recentBills = useMemo(() => {
    // Group live rows by bill so we don't show duplicates per rep.
    const seen = new Set<string>();
    const out: LiveVote[] = [];
    for (const r of items) {
      const key = `${r.congress}-${r.bill_number}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(r);
      if (out.length >= 10) break;
    }
    return out;
  }, [items]);

  const onBannerTap = () => {
    applyPending();
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <header className="flex items-center justify-between px-5 pb-2 pt-1">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Live feed
          </p>
          <h2 className="font-display text-base font-bold">Roll-call votes</h2>
        </div>
        <LiveIndicator status={status} />
      </header>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 pb-24">
        <NewContentBanner count={pendingCount} label="vote" onTap={onBannerTap} />

        <ScheduledVotesCarousel />

        {/* Recent live votes */}
        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Recent roll calls
          </h3>
          {recentBills.length === 0 ? (
            <RecentBillsFallback onPickRep={setSelectedRepId} />
          ) : (
            <ul className="space-y-2">
              {recentBills.map((row) => (
                <li key={row.id}>
                  <article className="rounded-xl border border-border/60 bg-card p-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {row.bill_number ?? "Vote"}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {row.vote_date
                          ? new Date(row.vote_date).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                            })
                          : ""}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">
                      {row.bill_title ?? row.bill_summary ?? "Untitled vote"}
                    </p>
                    {row.result && (
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Result: {row.result} · Yea {row.yea_count ?? 0} · Nay{" "}
                        {row.nay_count ?? 0}
                      </p>
                    )}
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Explore demo reps */}
        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Explore reps
          </h3>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {representatives.map((r) => (
              <button
                key={r.id}
                onClick={() =>
                  openRepIQ({
                    name: r.name,
                    photo: r.photo,
                    party: r.party,
                    chamber: r.chamber,
                    state: r.state,
                    district: r.district,
                    demoRepId: r.id,
                  })
                }
                className="flex shrink-0 flex-col items-center gap-1 rounded-xl bg-muted/40 p-2 text-center w-20"
              >
                <img
                  src={r.photo}
                  alt={r.name}
                  width={40}
                  height={40}
                  loading="lazy"
                  className="h-10 w-10 rounded-full object-cover"
                />
                <span className="text-[10px] font-medium leading-tight">
                  {r.name.split(" ")[0]}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </>
  );
};

const RecentBillsFallback = ({ onPickRep }: { onPickRep: (id: string) => void }) => (
  <ul className="space-y-2">
    {bills.slice(0, 6).map((b) => (
      <li key={b.id}>
        <button
          type="button"
          onClick={() => onPickRep("r1")}
          className="group flex w-full items-start gap-3 rounded-xl border border-border/60 bg-card p-3 text-left transition hover:border-accent/60"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {b.number}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {new Date(b.date).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
            <p className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">{b.title}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{b.category}</p>
          </div>
          <ChevronRight className="h-4 w-4 self-center text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </button>
      </li>
    ))}
  </ul>
);

/* ---------------- Rep detail (selected rep) ---------------- */
const RepDetailPanel = () => {
  const { selectedRepId, setSelectedRepId, trackedRepIds, toggleTrack, registerScrollContainer } =
    useDemo();
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => registerScrollContainer("track", scrollRef), [registerScrollContainer]);
  const rep = selectedRepId ? getRep(selectedRepId) : null;
  const { status } = useRealtimeFeed<LiveVote>({
    table: "votes_live",
    orderBy: "created_at",
    cacheKey: "votes_live",
    limit: 50,
  });
  if (!rep) return null;
  const repVotes = getVotesForRep(rep.id);
  const tracked = trackedRepIds.includes(rep.id);

  return (
    <>
      <header className="px-5 pt-2 pb-3">
        <div className="mb-2 flex items-center justify-between">
          <button
            onClick={() => setSelectedRepId(null)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:opacity-80"
          >
            <ArrowLeft className="h-3 w-3" /> All representatives
          </button>
          <LiveIndicator status={status} />
        </div>
        <div className="flex items-start gap-3">
          <img
            src={rep.photo}
            alt={rep.name}
            width={56}
            height={56}
            loading="lazy"
            className="h-14 w-14 rounded-full object-cover ring-2 ring-accent/30"
          />
          <div className="flex-1">
            <h2 className="font-display text-lg font-bold leading-tight">{rep.name}</h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <span className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${partyBgClass(rep.party)}`}>
                {partyName(rep.party)}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {rep.chamber} · {rep.state}
                {rep.district ? `-${rep.district}` : ""}
              </span>
            </div>
          </div>
          <button
            onClick={() => toggleTrack(rep.id)}
            className={`rounded-full p-2 transition ${
              tracked ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
            }`}
            aria-label="Toggle alerts"
          >
            <Bell className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3">
          <BipartisanGauge
            value={rep.bipartisanScore}
            caption={`How often ${rep.name.split(" ")[0]} votes with the other party.`}
          />
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 pb-24">
        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Contact
          </h3>
          <div className="grid grid-cols-4 gap-2">
            <ContactBtn icon={Phone} label="Call" />
            <ContactBtn icon={Mail} label="Email" />
            <ContactBtn icon={Globe} label="Site" />
            <ContactBtn icon={Twitter} label="X" />
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Recent votes
          </h3>
          <div className="space-y-3">
            {repVotes.map((v) => (
              <div key={v.id} className="space-y-2">
                <VerdictCard vote={v} bill={v.bill} rep={rep} variant="detail" />
                <DistrictImpactCallout billId={v.billId} />
                <PromiseCheck repId={rep.id} billId={v.billId} />
                <RepVotingPattern repId={rep.id} category={v.bill.category} />
                <RippleEffect billId={v.billId} />
                <ReactionBar billId={v.billId} />
                <div className="pt-1">
                  <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Related news
                  </h4>
                  <RelatedNewsForBill category={v.bill.category} limit={3} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Top funding sources
          </h3>
          <ul className="space-y-1">
            {rep.topFunders.map((f) => (
              <li
                key={f}
                className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2 text-xs"
              >
                <span>{f}</span>
                <Check className="h-3 w-3 text-muted-foreground" />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
};

const ContactBtn = ({ icon: Icon, label, href }: { icon: typeof Phone; label: string; href?: string }) => (
  <a
    href={href ?? "#"}
    className="flex flex-col items-center gap-1 rounded-xl bg-muted/50 py-2.5 text-foreground transition hover:bg-accent hover:text-accent-foreground"
  >
    <Icon className="h-4 w-4" />
    <span className="text-[10px] font-medium">{label}</span>
  </a>
);
