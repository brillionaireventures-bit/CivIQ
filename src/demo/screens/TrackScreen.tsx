import { useEffect, useRef } from "react";
import { ArrowLeft, Bell, Phone, Globe, Mail, Twitter, Check, Instagram, Facebook, Youtube, Building2, MapPin } from "lucide-react";
import { useDemo } from "../DemoContext";
import {
  getRep,
  getVotesForRep,
  partyBgClass,
  partyName,
  representatives,
} from "@/data/civiq";

const positionStyle = {
  Yea: "bg-success/15 text-success border-success/30",
  Nay: "bg-destructive/15 text-destructive border-destructive/30",
  Present: "bg-accent/20 text-accent-foreground border-accent/40",
} as const;

export const TrackScreen = () => {
  const { selectedRepId, setSelectedRepId, trackedRepIds, toggleTrack, registerScrollContainer } = useDemo();
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => registerScrollContainer("track", scrollRef), [registerScrollContainer]);
  const rep = selectedRepId ? getRep(selectedRepId) : getRep("r1");
  if (!rep) return null;
  const repVotes = getVotesForRep(rep.id);
  const tracked = trackedRepIds.includes(rep.id);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="px-5 pt-12 pb-3">
        <button
          onClick={() => setSelectedRepId(null)}
          className="mb-2 inline-flex items-center gap-1 text-xs text-muted-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> All representatives
        </button>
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
          <ul className="space-y-2">
            {repVotes.map((v) => (
              <li
                key={v.id}
                className="rounded-xl border border-border/60 bg-card p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {v.bill.number} · {v.bill.category}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold leading-tight">
                      {v.bill.title}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${positionStyle[v.position]}`}
                  >
                    {v.position}
                  </span>
                </div>
                <p className="mt-1.5 text-[12px] leading-snug text-muted-foreground">
                  {v.bill.summary}
                </p>
                <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <span
                    className={`inline-flex h-1.5 w-1.5 rounded-full ${
                      v.bill.status === "Passed"
                        ? "bg-success"
                        : v.bill.status === "Failed"
                        ? "bg-destructive"
                        : "bg-accent"
                    }`}
                  />
                  Bill {v.bill.status.toLowerCase()}
                </div>
              </li>
            ))}
          </ul>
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
