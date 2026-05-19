import { useEffect, useRef, useState } from "react";
import {
  ScrollText,
  Building2,
  Crown,
  BookOpen,
  Clock as ClockIcon,
  Users,
  ExternalLink,
  CalendarClock,
  MapPin,
} from "lucide-react";
import { GuideList } from "./LearnScreen";
import { SwipeNavigator } from "@/components/SwipeNavigator";
import { useDemo } from "../DemoContext";

type Section = "learn" | "elections" | "reference" | "resources";

const referenceSections = [
  { href: "/civipedia/documents", title: "Founding Documents", desc: "Constitution, Bill of Rights, Declaration", icon: ScrollText },
  { href: "/civipedia/structure", title: "Government Structure", desc: "Three branches & how a bill becomes law", icon: Building2 },
  { href: "/civipedia/presidents", title: "Presidents", desc: "Washington to today", icon: Crown },
  { href: "/civipedia/policies", title: "Policy Center", desc: "Live executive orders & policy", icon: BookOpen },
  { href: "/civipedia/timeline", title: "U.S. Timeline", desc: "Key events in American history", icon: ClockIcon },
  { href: "/civipedia/directory", title: "Directory", desc: "Current officials, all branches", icon: Users },
];

const externalResources = [
  { href: "https://vote.gov", name: "vote.gov", desc: "Official federal voter registration portal" },
  { href: "https://www.congress.gov", name: "Congress.gov", desc: "Bills, votes, and member records" },
  { href: "https://www.factcheck.org", name: "FactCheck.org", desc: "Nonpartisan fact-checking" },
  { href: "https://ballotpedia.org", name: "Ballotpedia", desc: "Encyclopedia of American politics" },
  { href: "https://www.govtrack.us", name: "GovTrack", desc: "Track Congress in real time" },
  { href: "https://www.opensecrets.org", name: "OpenSecrets", desc: "Money in politics & campaign finance" },
  { href: "https://www.politifact.com", name: "PolitiFact", desc: "Truth-O-Meter rated political claims" },
];

const SECTIONS: { id: Section; label: string }[] = [
  { id: "learn", label: "Learn" },
  { id: "elections", label: "Elections" },
  { id: "reference", label: "Reference" },
  { id: "resources", label: "Resources" },
];

export const LibraryScreen = () => {
  const [section, setSection] = useState<Section>("learn");
  const { registerScrollContainer } = useDemo();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerScrollContainer("library", scrollRef);
  }, [registerScrollContainer]);

  const idx = SECTIONS.findIndex((s) => s.id === section);
  const swipe = (dir: 1 | -1) => {
    const next = idx + dir;
    if (next >= 0 && next < SECTIONS.length) setSection(SECTIONS[next].id);
  };

  return (
    <div className="flex h-full flex-col">
      <header className="px-5 pt-12 pb-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Civipedia
        </p>
        <h1 className="font-display text-2xl font-bold leading-tight">
          Learn, register, explore
        </h1>
      </header>

      <nav className="sticky top-0 z-10 relative flex border-b border-border bg-background/95 backdrop-blur">
        {SECTIONS.map((s) => {
          const active = section === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={`relative flex-1 py-3 text-xs transition ${
                active ? "font-bold text-foreground" : "font-medium text-muted-foreground"
              }`}
            >
              {s.label}
            </button>
          );
        })}
        <span
          className="absolute bottom-0 h-0.5 rounded-full bg-accent transition-all duration-300"
          style={{
            width: `${100 / SECTIONS.length}%`,
            left: `${(idx * 100) / SECTIONS.length}%`,
          }}
        />
      </nav>

      <SwipeNavigator
        onSwipeLeft={() => swipe(1)}
        onSwipeRight={() => swipe(-1)}
        className="flex-1 min-h-0"
      >
        <div ref={scrollRef} className="h-full overflow-y-auto px-5 pb-6 pt-4">
          {section === "learn" && <GuideList />}
          {section === "elections" && <ElectionsSection />}
          {section === "reference" && <ReferenceSection />}
          {section === "resources" && <ResourcesSection />}
        </div>
      </SwipeNavigator>
    </div>
  );
};

const ElectionsSection = () => (
  <div className="space-y-4">
    <div className="rounded-xl border border-accent/40 bg-accent/5 p-4">
      <div className="flex items-center gap-2 text-accent">
        <CalendarClock className="h-4 w-4" />
        <p className="text-[11px] font-semibold uppercase tracking-wider">Next Election</p>
      </div>
      <h3 className="mt-2 font-display text-lg font-bold">November 3, 2026 — Midterm Elections</h3>
      <dl className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
        <div>
          <dt className="text-muted-foreground">Registration deadline</dt>
          <dd className="font-semibold">Oct 5, 2026</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Early voting</dt>
          <dd className="font-semibold">Oct 19 – Oct 30</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">Polling place finder</dt>
          <dd>
            <a
              href="https://www.vote.gov"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-accent underline"
            >
              <MapPin className="h-3 w-3" /> Find yours on vote.gov
            </a>
          </dd>
        </div>
      </dl>
    </div>

    <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
      <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          TurboVote · Register & request ballots
        </p>
        <a
          href="https://turbovote.org"
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-foreground"
          aria-label="Open TurboVote in new tab"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
      <iframe
        src="https://turbovote.org"
        title="TurboVote"
        className="h-[420px] w-full border-0"
        loading="lazy"
      />
    </div>

    <a
      href="https://www.vote.gov"
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between rounded-xl border border-border/60 bg-card p-3 transition hover:border-accent/60"
    >
      <div>
        <p className="text-sm font-semibold">vote.gov</p>
        <p className="text-[11px] text-muted-foreground">Official federal voter portal</p>
      </div>
      <ExternalLink className="h-4 w-4 text-muted-foreground" />
    </a>
  </div>
);

const ReferenceSection = () => (
  <div>
    <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-accent">
      Civipedia · American Democracy Reference
    </p>
    <div className="grid grid-cols-2 gap-2">
      {referenceSections.map(({ href, title, desc, icon: Icon }) => (
        <a
          key={href}
          href={href}
          className="rounded-xl border border-border/60 bg-card p-3 transition hover:border-accent/60 hover:shadow-soft"
        >
          <Icon className="h-4 w-4 text-accent" />
          <p className="mt-2 text-[12px] font-semibold leading-tight">{title}</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground line-clamp-2">{desc}</p>
        </a>
      ))}
    </div>
  </div>
);

const ResourcesSection = () => (
  <ul className="space-y-2">
    {externalResources.map((r) => (
      <li key={r.href}>
        <a
          href={r.href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-border/60 bg-card p-3 transition hover:border-accent/60"
        >
          <div>
            <p className="text-sm font-semibold">{r.name}</p>
            <p className="text-[11px] text-muted-foreground">{r.desc}</p>
          </div>
          <ExternalLink className="h-4 w-4 text-muted-foreground" />
        </a>
      </li>
    ))}
  </ul>
);
