import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, ChevronRight, ArrowLeft, Search } from "lucide-react";
import { RepIQModal, type RepIQRep } from "@/components/RepIQModal";
import {
  fetchAllMembers,
  fetchRepresentativesByZip,
  partyCode,
  deriveChamber,
  PARTY_HEX,
  type CongressMember,
  type CivicOfficial,
  type CivicOffice,
} from "@/data/apiConfig";

type PartyFilter = "All" | "D" | "R" | "I";
type ChamberFilter = "All" | "Senate" | "House";

const partyLabel = { D: "Democrat", R: "Republican", I: "Independent" } as const;

export default function Politicians() {
  const [members, setMembers] = useState<CongressMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [party, setParty] = useState<PartyFilter>("All");
  const [chamber, setChamber] = useState<ChamberFilter>("All");
  const [q, setQ] = useState("");

  const [zipReps, setZipReps] = useState<{ office: CivicOffice; official: CivicOfficial }[]>([]);
  const [zipLoading, setZipLoading] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);
  const [zipQueried, setZipQueried] = useState<string | null>(null);
  const [activeRep, setActiveRep] = useState<RepIQRep | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchAllMembers()
      .then((data) => {
        if (cancelled) return;
        if (!data.length) setError("No members returned.");
        setMembers(data);
      })
      .catch((e) => !cancelled && setError(String(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const isZip = /^\d{5}$/.test(q.trim());

  useEffect(() => {
    if (!isZip) {
      setZipReps([]);
      setZipError(null);
      setZipQueried(null);
      return;
    }
    const zip = q.trim();
    setZipLoading(true);
    setZipError(null);
    const t = setTimeout(async () => {
      const result = await fetchRepresentativesByZip(zip);
      setZipReps(result.reps.federal);
      setZipQueried(zip);
      if (result.reps.federal.length === 0) {
        setZipError("Couldn't find reps for that ZIP — try another 5-digit U.S. ZIP.");
      }
      setZipLoading(false);
    }, 350);
    return () => clearTimeout(t);
  }, [q, isZip]);

  const textQuery = !isZip ? q.trim().toLowerCase() : "";

  const filtered = useMemo(() => {
    return members.filter((m) => {
      const p = partyCode(m.partyName);
      const c = deriveChamber(m);
      if (party !== "All" && p !== party) return false;
      if (chamber !== "All" && c !== chamber) return false;
      if (textQuery) {
        const hay = `${m.name} ${m.state} ${m.partyName ?? ""}`.toLowerCase();
        if (!hay.includes(textQuery)) return false;
      }
      return true;
    });
  }, [members, party, chamber, textQuery]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60 bg-card/40 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
          <h1 className="font-display text-lg font-bold">Members of Congress</h1>
          <span className="text-xs text-muted-foreground">
            {loading ? "Loading…" : `${filtered.length} shown`}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-5">
        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              inputMode="search"
              placeholder="Enter ZIP code, name, state, or party…"
              className="w-full rounded-xl border border-border bg-card py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent"
            />
          </div>
        </div>

        {/* ZIP block */}
        {isZip && (
          <section className="mb-6">
            <p className="pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {zipLoading
                ? `Looking up ZIP ${q.trim()}…`
                : zipQueried
                  ? `Your representatives for ZIP ${zipQueried}`
                  : "Your representatives"}
            </p>
            {zipLoading && (
              <div className="flex items-center justify-center py-6 text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
              </div>
            )}
            {!zipLoading && zipError && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                {zipError}
              </div>
            )}
            {!zipLoading && zipReps.length > 0 && (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {zipReps.map(({ office, official }) => {
                  const p = partyCode(official.party);
                  const color = PARTY_HEX[p];
                  const card = (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveRep({
                          name: official.name,
                          photo: official.photoUrl ?? null,
                          party: official.party ?? p,
                          bioguideId: official.bioguideId ?? null,
                          officeName: office.name,
                          chamber: office.name.toLowerCase().includes("senat") ? "Senate" : "House",
                        })
                      }
                      className="group flex h-full w-full items-stretch overflow-hidden rounded-xl border border-border/60 bg-card text-left transition hover:border-accent/60 hover:shadow-soft"
                    >
                      <span
                        aria-hidden
                        className="w-1.5 shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <div className="flex flex-1 items-center gap-3 p-3">
                        <img
                          src={official.photoUrl ?? "/placeholder.svg"}
                          alt={official.name}
                          width={48}
                          height={48}
                          loading="lazy"
                          onError={(e) =>
                            ((e.target as HTMLImageElement).src = "/placeholder.svg")
                          }
                          className="h-12 w-12 rounded-full object-cover ring-1 ring-border"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold leading-tight">
                            {official.name}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span
                              className="rounded-full px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground"
                              style={{ backgroundColor: color }}
                            >
                              {partyLabel[p]}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {office.name}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </div>
                    </button>
                  );
                  return (
                    <li key={`${office.divisionId}-${official.name}`}>
                      {card}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {/* Filters */}
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <FilterRow<PartyFilter>
            label="Party"
            options={["All", "D", "R", "I"]}
            value={party}
            onChange={setParty}
            renderLabel={(v) => (v === "All" ? "All" : partyLabel[v])}
            colorFor={(v) => (v === "All" ? undefined : PARTY_HEX[v])}
          />
          <FilterRow<ChamberFilter>
            label="Chamber"
            options={["All", "Senate", "House"]}
            value={chamber}
            onChange={setChamber}
            renderLabel={(v) => v}
          />
        </div>

        {loading && (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading members…
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        {!loading && !error && (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((m) => {
              const p = partyCode(m.partyName);
              const c = deriveChamber(m);
              const color = PARTY_HEX[p];
              return (
                <li key={m.bioguideId}>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveRep({
                        name: m.name,
                        photo: m.depiction?.imageUrl ?? null,
                        party: m.partyName ?? p,
                        state: m.state,
                        district: m.district ?? null,
                        chamber: c,
                        bioguideId: m.bioguideId,
                      })
                    }
                    className="group flex h-full w-full items-stretch overflow-hidden rounded-xl border border-border/60 bg-card text-left transition hover:border-accent/60 hover:shadow-soft"
                  >
                    <span
                      aria-hidden
                      className="w-1.5 shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <div className="flex flex-1 items-center gap-3 p-3">
                      <img
                        src={m.depiction?.imageUrl ?? "/placeholder.svg"}
                        alt={m.name}
                        width={48}
                        height={48}
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/placeholder.svg";
                        }}
                        className="h-12 w-12 rounded-full object-cover ring-1 ring-border"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold leading-tight">
                          {m.name}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span
                            className="rounded-full px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground"
                            style={{ backgroundColor: color }}
                          >
                            {partyLabel[p]}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {c} · {m.state}
                            {m.district ? `-${m.district}` : ""}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[11px] text-muted-foreground">
                          Most recent vote: <span className="text-foreground/70">—</span>
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <RepIQModal open={!!activeRep} rep={activeRep} onClose={() => setActiveRep(null)} />
    </div>
  );
}

function FilterRow<T extends string>({
  label,
  options,
  value,
  onChange,
  renderLabel,
  colorFor,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  renderLabel: (v: T) => string;
  colorFor?: (v: T) => string | undefined;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = value === opt;
          const color = colorFor?.(opt);
          return (
            <button
              key={opt}
              onClick={() => onChange(opt)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                active
                  ? "border-transparent text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted"
              }`}
              style={active ? { backgroundColor: color ?? "hsl(var(--accent))" } : undefined}
            >
              {renderLabel(opt)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
