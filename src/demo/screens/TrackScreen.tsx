import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Bell, Phone, Globe, Mail, Twitter, Check } from "lucide-react";
import { useDemo } from "../DemoContext";
import {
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
import { useRealtimeFeed } from "@/hooks/useRealtimeFeed";
import { NewContentBanner } from "@/components/live/NewContentBanner";
import { LiveIndicator } from "@/components/live/LiveIndicator";
import { LiveNewsList } from "@/components/news/LiveNewsList";
import { MyRepsPanel } from "../components/MyRepsPanel";

type Section = "votes" | "reps";
const SECTION_KEY = "civiq:votes-tab-section";

interface LiveVote { id: string; created_at: string; [k: string]: any }


export const TrackScreen = () => {
  const [section, setSection] = useState<Section>(() => {
    try {
      const saved = localStorage.getItem(SECTION_KEY);
      if (saved === "votes" || saved === "reps") return saved;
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
          <button
            type="button"
            onClick={() => setSection("votes")}
            className={`rounded-full px-3 py-1 font-semibold transition ${
              section === "votes" ? "bg-foreground text-background" : "text-muted-foreground"
            }`}
          >
            Roll-Call Votes
          </button>
          <button
            type="button"
            onClick={() => setSection("reps")}
            className={`rounded-full px-3 py-1 font-semibold transition ${
              section === "reps" ? "bg-foreground text-background" : "text-muted-foreground"
            }`}
          >
            My Reps
          </button>
        </div>
      </div>
      {section === "votes" ? <RollCallVotesPanel /> : <MyRepsPanel />}
    </div>
  );
};

const RollCallVotesPanel = () => {
  const { selectedRepId, setSelectedRepId, trackedRepIds, toggleTrack, registerScrollContainer } = useDemo();
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => registerScrollContainer("track", scrollRef), [registerScrollContainer]);
  const rep = selectedRepId ? getRep(selectedRepId) : getRep("r1");
  const { pendingCount, applyPending, status } = useRealtimeFeed<LiveVote>({
    table: "votes_live",
    orderBy: "created_at",
    cacheKey: "votes_live",
    limit: 50,
  });
  if (!rep) return null;
  const repVotes = getVotesForRep(rep.id);
  const tracked = trackedRepIds.includes(rep.id);

  const onBannerTap = () => {
    applyPending();
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>

      {/* Header */}
      <header className="px-5 pt-12 pb-3">
        <div className="mb-2 flex items-center justify-between">
          <button
            onClick={() => setSelectedRepId(null)}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground"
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

        {/* Bipartisan score */}
        <div className="mt-3 rounded-xl bg-muted/50 p-3">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Bipartisan score
            </span>
            <span className="font-display text-lg font-bold">{rep.bipartisanScore}/100</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-background">
            <div
              className="h-full bg-gold rounded-full"
              style={{ width: `${rep.bipartisanScore}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            How often {rep.name.split(" ")[0]} votes with the other party.
          </p>
        </div>
      </header>

      {/* Scrollable content */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 pb-24">
        <NewContentBanner count={pendingCount} label="vote" onTap={onBannerTap} />

        {/* Contact */}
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

        {/* Recent votes */}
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
                  <LiveNewsList
                    source={{ mode: "topic", topic: v.bill.title }}
                    limit={3}
                    compact
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Top funders */}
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

        {/* Tracked reps quick switch */}
        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            More reps to explore
          </h3>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {representatives
              .filter((r) => r.id !== rep.id)
              .slice(0, 5)
              .map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedRepId(r.id)}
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
    </div>
  );
};

const ContactBtn = ({ icon: Icon, label, href }: { icon: typeof Phone; label: string; href?: string }) => (
  <a
    href={href ?? "#"}
    target={href ? "_blank" : undefined}
    rel={href ? "noopener noreferrer" : undefined}
    className="flex flex-col items-center gap-1 rounded-xl bg-muted/50 py-2.5 text-foreground transition hover:bg-accent hover:text-accent-foreground"
  >
    <Icon className="h-4 w-4" />
    <span className="text-[10px] font-medium">{label}</span>
  </a>
);
