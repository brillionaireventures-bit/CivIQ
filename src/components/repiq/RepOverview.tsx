import { useEffect, useMemo, useState } from "react";
import { Award, CalendarRange, ChevronDown, ChevronUp, Gavel, Info, Landmark, ScrollText, Users } from "lucide-react";
import type { MemberDetail, SponsoredBill } from "@/services/congressService";
import { getSponsoredBills } from "@/services/congressService";
import type { DistrictStats } from "@/services/censusService";
import type { CampaignTotals } from "@/services/fecService";
import { fetchPartyAlignment, type PartyAlignment } from "@/services/rollCallService";
import { partyHex } from "@/data/civiq";
import { RepBio } from "@/components/repiq/RepBio";

interface Props {
  bioguideId: string | null;
  member: MemberDetail | null;
  memberLoading?: boolean;
  stats: DistrictStats | null;
  statsLoading?: boolean;
  finance: CampaignTotals | null;
  financeLoading?: boolean;
  color: string;
  /** Opens the Votes tab, used by the "see votes" links. */
  onShowVotes?: () => void;
}

const fmt = (n: number) => n.toLocaleString();
const compactMoney = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `$${Math.round(n / 1_000)}K` : `$${Math.round(n)}`;

/** Overview tab of a representative's profile. Every section hides itself when it has no data. */
export const RepOverview = ({
  bioguideId,
  member,
  memberLoading,
  stats,
  statsLoading,
  finance,
  financeLoading,
  color,
  onShowVotes,
}: Props) => {
  return (
    <div className="space-y-4">
      {member && <QuickFacts member={member} color={color} />}
      {member && bioguideId && (
        <PartyAlignmentCard bioguideId={bioguideId} member={member} color={color} onShowVotes={onShowVotes} />
      )}
      {bioguideId && (
        <Card icon={<Info className="h-3.5 w-3.5" />} title="About">
          <RepBio bioguideId={bioguideId} />
        </Card>
      )}
      {member && member.terms.length > 0 && <CareerTimeline member={member} color={color} />}
      {bioguideId && <BillTopics bioguideId={bioguideId} color={color} />}
      {(statsLoading || stats) && <DistrictCard stats={stats} loading={statsLoading} member={member} />}
      {memberLoading && !member ? (
        <SkeletonCard />
      ) : member && member.committees.length > 0 ? (
        <CommitteesCard committees={member.committees} color={color} />
      ) : null}
      {(financeLoading || finance) && <FinanceCard finance={finance} loading={financeLoading} color={color} />}
    </div>
  );
};

// ─── Building blocks ──────────────────────────────────────────────────────

const Card = ({
  icon,
  title,
  right,
  children,
}: {
  icon?: React.ReactNode;
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section className="rounded-2xl border border-border/60 bg-card p-3.5 shadow-sm">
    <div className="mb-2 flex items-center justify-between gap-2">
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {icon}
        {title}
      </p>
      {right}
    </div>
    {children}
  </section>
);

const SkeletonCard = () => (
  <div className="space-y-2 rounded-2xl border border-border/60 bg-card p-3.5">
    <div className="h-3 w-24 animate-pulse rounded bg-muted/60" />
    <div className="h-10 animate-pulse rounded-lg bg-muted/40" />
  </div>
);

/** Counts up from 0 to the value. */
const CountUp = ({ value, format = fmt }: { value: number; format?: (n: number) => string }) => {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 900);
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span aria-label={format(value)}>{format(shown)}</span>;
};

// ─── Quick facts ──────────────────────────────────────────────────────────

const QuickFacts = ({ member, color }: { member: MemberDetail; color: string }) => {
  const thisYear = new Date().getFullYear();
  const firstYear = member.terms[0]?.startYear;
  const years = firstYear ? thisYear - firstYear : null;
  const age = member.birthYear ? thisYear - member.birthYear : null;
  const houseTerms = member.terms.filter((t) => t.chamber === "House").length;
  const senateTerms = member.terms.filter((t) => t.chamber === "Senate").length;
  // Congress.gov lists one term per Congress (2 years); Senate terms are 6 years.
  const termsLabel =
    houseTerms && senateTerms
      ? `${houseTerms} House + ${Math.ceil(senateTerms / 3)} Senate`
      : senateTerms
        ? String(Math.ceil(senateTerms / 3))
        : String(houseTerms);
  const currentLeadership = member.leadership.find((l) => l.current) ?? null;

  const tiles: Array<{ label: string; value: React.ReactNode; hint?: string }> = [];
  if (years != null) tiles.push({ label: "Years in Congress", value: <CountUp value={years} />, hint: `since ${firstYear}` });
  if (member.terms.length) tiles.push({ label: "Terms", value: termsLabel });
  if (member.sponsoredCount != null) tiles.push({ label: "Bills sponsored", value: <CountUp value={member.sponsoredCount} /> });
  if (member.cosponsoredCount != null) tiles.push({ label: "Bills cosponsored", value: <CountUp value={member.cosponsoredCount} /> });
  if (member.committees.length) tiles.push({ label: "Committees", value: <CountUp value={member.committees.length} /> });
  if (age != null) tiles.push({ label: "Age", value: <CountUp value={age} />, hint: `born ${member.birthYear}` });

  if (!tiles.length && !currentLeadership) return null;
  return (
    <div className="space-y-2">
      {currentLeadership && (
        <div
          className="flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold text-white shadow-sm"
          style={{ background: `linear-gradient(90deg, ${color}, ${color}cc)` }}
        >
          <Award className="h-4 w-4" />
          {currentLeadership.type}
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        {tiles.slice(0, 6).map((t) => (
          <div
            key={t.label}
            className="group rounded-xl border border-border/60 bg-card p-2.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <p className="font-display text-xl font-bold leading-none tabular-nums" style={{ color }}>
              {t.value}
            </p>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{t.label}</p>
            {t.hint && <p className="text-[9px] text-muted-foreground/80">{t.hint}</p>}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Party alignment (real, from roll calls) ──────────────────────────────

const PartyAlignmentCard = ({
  bioguideId,
  member,
  color,
  onShowVotes,
}: {
  bioguideId: string;
  member: MemberDetail;
  color: string;
  onShowVotes?: () => void;
}) => {
  const [a, setA] = useState<PartyAlignment | null | undefined>(undefined);
  const [explain, setExplain] = useState(false);

  useEffect(() => {
    let active = true;
    setA(undefined);
    fetchPartyAlignment(bioguideId, member.chamber === "Senate" ? "Senate" : "House", member.name, member.state).then(
      (r) => active && setA(r),
    );
    return () => {
      active = false;
    };
  }, [bioguideId, member.chamber, member.name, member.state]);

  if (a === null) return null;
  if (a === undefined) {
    return (
      <Card icon={<Gavel className="h-3.5 w-3.5" />} title="How they vote">
        <div className="space-y-2">
          <div className="h-4 animate-pulse rounded-full bg-muted/50" />
          <p className="text-[11px] text-muted-foreground">Crunching recent roll-call votes…</p>
        </div>
      </Card>
    );
  }

  const loyalty = Math.round((a.withParty / a.counted) * 100);
  const crossPct = a.splitVotes ? Math.round((a.crossedOver / a.splitVotes) * 100) : null;
  const against = a.counted - a.withParty;
  const partyName = a.party === "R" ? "Republicans" : "Democrats";
  const otherName = a.party === "R" ? "Democrats" : "Republicans";
  const otherColor = a.party === "R" ? partyHex.D : partyHex.R;
  const segments = [
    { label: `With ${partyName}`, n: a.withParty, color },
    { label: `Against ${partyName}`, n: against, color: otherColor },
    { label: "Missed / present", n: a.missed, color: "hsl(var(--muted-foreground) / 0.35)" },
  ].filter((s) => s.n > 0);
  const total = segments.reduce((s, x) => s + x.n, 0);

  return (
    <Card
      icon={<Gavel className="h-3.5 w-3.5" />}
      title="How they vote"
      right={
        <button
          type="button"
          onClick={() => setExplain((v) => !v)}
          className="text-[10px] font-semibold text-muted-foreground underline-offset-2 hover:underline"
        >
          {explain ? "Hide" : "How is this measured?"}
        </button>
      }
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="font-display text-3xl font-bold leading-none tabular-nums" style={{ color }}>
            <CountUp value={loyalty} />%
          </p>
          <p className="mt-1 text-xs text-muted-foreground">votes with fellow {partyName}</p>
        </div>
        {crossPct != null && (
          <div className="text-right">
            <p className="font-display text-xl font-bold leading-none tabular-nums" style={{ color: otherColor }}>
              <CountUp value={crossPct} />%
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              sides with {otherName}
              <br />
              when parties split
            </p>
          </div>
        )}
      </div>

      <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-muted/40" role="img" aria-label="Vote breakdown">
        {segments.map((s) => (
          <div
            key={s.label}
            title={`${s.label}: ${s.n}`}
            className="h-full transition-all duration-700"
            style={{ width: `${(s.n / total) * 100}%`, backgroundColor: s.color }}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
        {segments.map((s) => (
          <span key={s.label} className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
            {s.label} <b className="tabular-nums text-foreground">{s.n}</b>
          </span>
        ))}
      </div>

      {explain && (
        <p className="mt-2 rounded-lg bg-muted/40 p-2 text-[11px] leading-relaxed text-muted-foreground">
          Based on the {a.total} most recent {member.chamber === "Senate" ? "Senate" : "House"} roll-call votes we
          could load ({a.source === "congress.gov" ? "Congress.gov" : "LegiScan"}). A vote counts as "with party"
          when it matches how most {partyName} voted. Of {a.splitVotes} votes where most Democrats and most
          Republicans voted opposite ways, this member sided with the {otherName} {a.crossedOver} time
          {a.crossedOver === 1 ? "" : "s"}.
        </p>
      )}
      {onShowVotes && (
        <button
          type="button"
          onClick={onShowVotes}
          className="mt-2 text-[11px] font-semibold underline-offset-2 hover:underline"
          style={{ color }}
        >
          See every vote →
        </button>
      )}
    </Card>
  );
};

// ─── Career timeline ──────────────────────────────────────────────────────

const CareerTimeline = ({ member, color }: { member: MemberDetail; color: string }) => {
  const thisYear = new Date().getFullYear();
  // Merge consecutive terms in the same chamber into one span.
  const spans = useMemo(() => {
    const out: Array<{ chamber: string; start: number; end: number; district?: string | number | null; state?: string }> = [];
    for (const t of member.terms) {
      const start = t.startYear ?? 0;
      const end = t.endYear ?? thisYear;
      const last = out[out.length - 1];
      if (last && last.chamber === t.chamber && start - last.end <= 1) {
        last.end = Math.max(last.end, end);
        last.district = t.district ?? last.district; // show the latest district
        last.state = t.state || last.state;
      }
      else out.push({ chamber: t.chamber || "Congress", start, end, district: t.district, state: t.state });
    }
    return out.filter((s) => s.start);
  }, [member.terms, thisYear]);
  const [active, setActive] = useState<number | null>(null);
  if (!spans.length) return null;
  const min = spans[0].start;
  const max = Math.max(thisYear, ...spans.map((s) => s.end));
  const range = Math.max(1, max - min);
  const shown = active != null ? spans[active] : spans[spans.length - 1];

  return (
    <Card icon={<CalendarRange className="h-3.5 w-3.5" />} title="Career">
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-border" />
        {spans.map((s, i) => {
          const left = ((s.start - min) / range) * 100;
          const width = Math.max(2, ((s.end - s.start) / range) * 100);
          const senate = s.chamber === "Senate";
          return (
            <button
              key={`${s.chamber}-${s.start}`}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-label={`${s.chamber} ${s.start} to ${s.end}`}
              className={`absolute top-1/2 h-4 -translate-y-1/2 rounded-full transition-all hover:h-6 ${
                active === i ? "ring-2 ring-offset-1 ring-offset-card" : ""
              }`}
              style={{
                left: `${left}%`,
                width: `${width}%`,
                backgroundColor: senate ? color : `${color}88`,
                // @ts-expect-error CSS custom property for the ring colour
                "--tw-ring-color": color,
              }}
            />
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[9px] tabular-nums text-muted-foreground">
        <span>{min}</span>
        <span>{max}</span>
      </div>
      <p className="mt-1.5 text-xs">
        <b>{shown.chamber === "Senate" ? "U.S. Senate" : "U.S. House"}</b>
        {shown.chamber !== "Senate" && shown.district ? ` · ${shown.state}-${shown.district}` : shown.state ? ` · ${shown.state}` : ""}
        <span className="text-muted-foreground">
          {" "}
          · {shown.start}–{shown.end >= thisYear ? "present" : shown.end}
        </span>
      </p>
      {member.leadership.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {Array.from(new Set(member.leadership.map((l) => l.type)))
            .slice(0, 5)
            .map((t) => (
              <span key={t} className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                {t}
              </span>
            ))}
        </div>
      )}
    </Card>
  );
};

// ─── Bill topics ──────────────────────────────────────────────────────────

const BillTopics = ({ bioguideId, color }: { bioguideId: string; color: string }) => {
  const [bills, setBills] = useState<SponsoredBill[] | null>(null);
  const [topic, setTopic] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setBills(null);
    setTopic(null);
    getSponsoredBills(bioguideId, 75).then((b) => active && setBills(b));
    return () => {
      active = false;
    };
  }, [bioguideId]);

  const topics = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of bills ?? []) {
      const k = b.policyArea || "Other";
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [bills]);

  if (bills === null) return <SkeletonCard />;
  if (!bills.length) return null;
  const top = topics[0]?.[1] ?? 1;
  const becameLaw = bills.filter((b) => /became public law|signed by president/i.test(b.latestAction ?? "")).length;
  const list = topic ? bills.filter((b) => (b.policyArea || "Other") === topic) : [];

  return (
    <Card
      icon={<ScrollText className="h-3.5 w-3.5" />}
      title="What they work on"
      right={
        becameLaw > 0 ? (
          <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success">
            {becameLaw} became law
          </span>
        ) : undefined
      }
    >
      <p className="mb-2 text-[11px] text-muted-foreground">
        Topics of their {bills.length} most recent bills. Tap a topic to see them.
      </p>
      <ul className="space-y-1.5">
        {topics.map(([name, n]) => {
          const on = topic === name;
          return (
            <li key={name}>
              <button
                type="button"
                onClick={() => setTopic(on ? null : name)}
                className={`group w-full rounded-lg px-1.5 py-1 text-left transition ${on ? "bg-muted/60" : "hover:bg-muted/40"}`}
                aria-expanded={on}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold">{name}</span>
                  <span className="flex items-center gap-1 tabular-nums text-muted-foreground">
                    {n}
                    {on ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted/50">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${(n / top) * 100}%`, backgroundColor: color, opacity: on ? 1 : 0.75 }}
                  />
                </div>
              </button>
              {on && (
                <ul className="mt-1 space-y-1 pl-1.5">
                  {list.slice(0, 8).map((b) => (
                    <li key={b.id} className="rounded-lg border border-border/60 bg-background p-2">
                      <a
                        href={`https://www.congress.gov/bill/${b.congress}th-congress/${billPath(b.type)}/${b.number}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-semibold leading-snug hover:underline"
                      >
                        <span className="text-muted-foreground">
                          {(b.type ?? "").toUpperCase()} {b.number} ·{" "}
                        </span>
                        {b.title}
                      </a>
                      {b.latestAction && (
                        <p className="mt-0.5 line-clamp-2 text-[10px] text-muted-foreground">
                          {b.latestActionDate ? `${b.latestActionDate}: ` : ""}
                          {b.latestAction}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

function billPath(type?: string): string {
  const t = (type ?? "").toLowerCase();
  const map: Record<string, string> = {
    hr: "house-bill",
    s: "senate-bill",
    hres: "house-resolution",
    sres: "senate-resolution",
    hjres: "house-joint-resolution",
    sjres: "senate-joint-resolution",
    hconres: "house-concurrent-resolution",
    sconres: "senate-concurrent-resolution",
  };
  return map[t] ?? "house-bill";
}

// ─── District, committees, money ──────────────────────────────────────────

const DistrictCard = ({
  stats,
  loading,
  member,
}: {
  stats: DistrictStats | null;
  loading?: boolean;
  member: MemberDetail | null;
}) => {
  if (loading && !stats) return <SkeletonCard />;
  if (!stats) return null;
  const povertyPct = stats.povertyCount && stats.population ? (stats.povertyCount / stats.population) * 100 : null;
  const usMedian = 77_719; // U.S. median household income, ACS 2023 5-year
  const title = member?.chamber === "Senate" ? `${member.state} at a glance` : "Their district";
  return (
    <Card icon={<Users className="h-3.5 w-3.5" />} title={title}>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="People" value={<CountUp value={stats.population} />} />
        <Stat label="Median income" value={stats.medianIncome ? `$${fmt(stats.medianIncome)}` : "—"} />
        <Stat label="In poverty" value={povertyPct != null ? `${povertyPct.toFixed(1)}%` : "—"} />
      </div>
      {stats.medianIncome && (
        <div className="mt-3">
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>Income vs. U.S. median</span>
            <span className="font-semibold tabular-nums text-foreground">
              {stats.medianIncome >= usMedian ? "+" : ""}
              {Math.round(((stats.medianIncome - usMedian) / usMedian) * 100)}%
            </span>
          </div>
          <div className="relative mt-1 h-2 rounded-full bg-muted/50">
            <div
              className="absolute top-1/2 h-4 w-0.5 -translate-y-1/2 bg-foreground/50"
              style={{ left: "50%" }}
              title="U.S. median"
            />
            <div
              className="h-full rounded-full bg-primary transition-all duration-700"
              style={{ width: `${Math.min(100, (stats.medianIncome / (usMedian * 2)) * 100)}%` }}
            />
          </div>
        </div>
      )}
    </Card>
  );
};

const Stat = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="rounded-lg bg-muted/30 p-2">
    <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
    <p className="mt-0.5 font-display text-sm font-bold tabular-nums">{value}</p>
  </div>
);

const CommitteesCard = ({ committees, color }: { committees: MemberDetail["committees"]; color: string }) => {
  const [all, setAll] = useState(false);
  const shown = all ? committees : committees.slice(0, 5);
  return (
    <Card icon={<Landmark className="h-3.5 w-3.5" />} title={`Committees (${committees.length})`}>
      <ul className="space-y-1.5">
        {shown.map((c, i) => (
          <li
            key={`${c.name}-${i}`}
            className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-background px-2.5 py-1.5"
          >
            <span className="text-xs font-semibold leading-tight">{c.name}</span>
            <span
              className="shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
              style={
                c.role === "Member"
                  ? { border: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }
                  : { backgroundColor: color, color: "white" }
              }
            >
              {c.role}
            </span>
          </li>
        ))}
      </ul>
      {committees.length > 5 && (
        <button
          type="button"
          onClick={() => setAll((v) => !v)}
          className="mt-2 text-[11px] font-semibold underline-offset-2 hover:underline"
          style={{ color }}
        >
          {all ? "Show fewer" : `Show all ${committees.length}`}
        </button>
      )}
    </Card>
  );
};

const FinanceCard = ({
  finance,
  loading,
  color,
}: {
  finance: CampaignTotals | null;
  loading?: boolean;
  color: string;
}) => {
  if (loading && !finance) return <SkeletonCard />;
  if (!finance) return null;
  const max = Math.max(finance.receipts, finance.disbursements, 1);
  const rows = [
    { label: "Raised", n: finance.receipts, color },
    { label: "Spent", n: finance.disbursements, color: "hsl(var(--muted-foreground))" },
  ];
  return (
    <Card
      icon={<span className="text-[11px] font-black">$</span>}
      title="Campaign money"
    >
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="flex justify-between text-[11px]">
              <span className="font-semibold">{r.label}</span>
              <span className="font-display font-bold tabular-nums">
                <CountUp value={Math.round(r.n)} format={compactMoney} />
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted/50">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${(r.n / max) * 100}%`, backgroundColor: r.color }}
              />
            </div>
          </li>
        ))}
      </ul>
      {(finance.individual ?? 0) + (finance.pacs ?? 0) > 0 && (
        <div className="mt-3">
          <p className="text-[10px] font-semibold text-muted-foreground">Where the money came from</p>
          <div className="mt-1 flex h-2.5 overflow-hidden rounded-full bg-muted/50">
            <div
              className="h-full bg-primary"
              style={{ width: `${((finance.individual ?? 0) / ((finance.individual ?? 0) + (finance.pacs ?? 0))) * 100}%` }}
            />
            <div className="h-full flex-1 bg-accent" />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
            <span>
              Individuals{" "}
              <b className="text-foreground">
                {Math.round(((finance.individual ?? 0) / ((finance.individual ?? 0) + (finance.pacs ?? 0))) * 100)}%
              </b>
            </span>
            <span>
              PACs{" "}
              <b className="text-foreground">
                {Math.round(((finance.pacs ?? 0) / ((finance.individual ?? 0) + (finance.pacs ?? 0))) * 100)}%
              </b>
            </span>
          </div>
        </div>
      )}
      <p className="mt-2 text-[10px] text-muted-foreground">
        FEC totals{finance.cycle ? ` for the ${finance.cycle - 1}–${finance.cycle} cycle` : ""}.
      </p>
    </Card>
  );
};
