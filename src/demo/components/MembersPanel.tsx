import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Loader2, X } from "lucide-react";
import {
  fetchAllMembers,
  partyCode,
  PARTY_HEX,
  type CongressMember,
} from "@/data/apiConfig";
import { RepIQModal, type RepIQRep } from "@/components/RepIQModal";

const partyLabel = { D: "Democrat", R: "Republican", I: "Independent" } as const;
const ZIP_KEY = "civiq:my-reps-zip";

type PartyFilter = "all" | "D" | "R" | "I";
type ChamberFilter = "all" | "House" | "Senate";

function memberChamber(m: CongressMember): "House" | "Senate" {
  const c = (m.terms?.item?.[0]?.chamber ?? "").toLowerCase();
  return c.includes("senate") ? "Senate" : "House";
}

export const MembersPanel = () => {
  const [members, setMembers] = useState<CongressMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [party, setParty] = useState<PartyFilter>("all");
  const [chamber, setChamber] = useState<ChamberFilter>("all");
  const [stateAbbr, setStateAbbr] = useState<string>("all");
  const [scoreMin, setScoreMin] = useState(0);
  const [myState, setMyState] = useState<string | null>(null);
  const [active, setActive] = useState<RepIQRep | null>(null);
  const [visible, setVisible] = useState(60);

  useEffect(() => {
    setLoading(true);
    fetchAllMembers()
      .then((m) => setMembers(m ?? []))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  }, []);

  // My State derived from saved ZIP via the same Zippopotam endpoint used elsewhere.
  useEffect(() => {
    const zip = (() => {
      try {
        return localStorage.getItem(ZIP_KEY);
      } catch {
        return null;
      }
    })();
    if (!zip || !/^\d{5}$/.test(zip)) return;
    let cancel = false;
    fetch(`https://api.zippopotam.us/us/${zip}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (cancel || !j) return;
        const abbr = j.places?.[0]?.["state abbreviation"] ?? null;
        if (abbr) setMyState(abbr);
      })
      .catch(() => {});
    return () => {
      cancel = true;
    };
  }, []);

  const allStates = useMemo(() => {
    const s = new Set<string>();
    members.forEach((m) => m.state && s.add(m.state));
    return Array.from(s).sort();
  }, [members]);

  const filtered = useMemo(() => {
    return members.filter((m) => {
      const mp = partyCode(m.partyName);
      if (party !== "all" && mp !== party) return false;
      const ch = memberChamber(m);
      if (chamber !== "all" && ch !== chamber) return false;
      if (stateAbbr !== "all" && m.state !== stateAbbr) return false;
      // Score filter not available on roster API — only applies when chip > 0.
      if (scoreMin > 0) return false;
      return true;
    });
  }, [members, party, chamber, stateAbbr, scoreMin]);

  const reset = () => {
    setParty("all");
    setChamber("all");
    setStateAbbr("all");
    setScoreMin(0);
  };

  return (
    <div className="flex flex-col">
      <div className="px-5 pt-1 pb-2">
        <p className="text-[11px] text-muted-foreground">
          {loading ? "Loading members…" : `${filtered.length} of ${members.length} members`}
        </p>
      </div>

      {/* Filter chips */}
      <div className="px-3 pb-2">
        <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Chip label="Party" active={party !== "all"} onClick={() => {}}>
            <select
              value={party}
              onChange={(e) => setParty(e.target.value as PartyFilter)}
              className="bg-transparent text-xs font-semibold outline-none"
            >
              <option value="all">All</option>
              <option value="D">Democrat</option>
              <option value="R">Republican</option>
              <option value="I">Independent</option>
            </select>
          </Chip>
          <Chip label="State" active={stateAbbr !== "all"} onClick={() => {}}>
            <select
              value={stateAbbr}
              onChange={(e) => setStateAbbr(e.target.value)}
              className="bg-transparent text-xs font-semibold outline-none"
            >
              <option value="all">All</option>
              {allStates.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Chip>
          <Chip label="Chamber" active={chamber !== "all"} onClick={() => {}}>
            <select
              value={chamber}
              onChange={(e) => setChamber(e.target.value as ChamberFilter)}
              className="bg-transparent text-xs font-semibold outline-none"
            >
              <option value="all">All</option>
              <option value="House">House</option>
              <option value="Senate">Senate</option>
            </select>
          </Chip>
          <button
            type="button"
            onClick={() => myState && setStateAbbr(myState)}
            disabled={!myState}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
              myState && stateAbbr === myState
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border bg-card text-foreground disabled:opacity-40"
            }`}
          >
            My State{myState ? ` (${myState})` : ""}
          </button>
          {(party !== "all" || chamber !== "all" || stateAbbr !== "all" || scoreMin > 0) && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground"
            >
              <X className="h-3 w-3" /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-24">
        {loading ? (
          <div className="flex items-center justify-center py-10 text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading 535 members…
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">
            No members match these filters.
          </p>
        ) : (
          <>
            <ul className="space-y-2 px-2">
              {filtered.slice(0, visible).map((m) => {
                const p = partyCode(m.partyName);
                const color = PARTY_HEX[p];
                const ch = memberChamber(m);
                return (
                  <li key={m.bioguideId}>
                    <button
                      type="button"
                      onClick={() =>
                        setActive({
                          name: m.name,
                          photo: m.depiction?.imageUrl ?? null,
                          party: m.partyName ?? p,
                          state: m.state,
                          district: m.district ?? null,
                          chamber: ch,
                          bioguideId: m.bioguideId,
                        })
                      }
                      className="group flex w-full items-center gap-3 rounded-xl border border-border/60 bg-card p-3 text-left transition-all hover:border-accent/60 hover:shadow-soft"
                    >
                      <img
                        src={m.depiction?.imageUrl ?? "/placeholder.svg"}
                        alt={m.name}
                        width={44}
                        height={44}
                        loading="lazy"
                        onError={(e) =>
                          ((e.target as HTMLImageElement).src = "/placeholder.svg")
                        }
                        className="h-11 w-11 rounded-full object-cover ring-1 ring-border"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold leading-tight">
                          {m.name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span
                            className="rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white"
                            style={{ backgroundColor: color }}
                          >
                            {partyLabel[p]}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {ch} · {m.state}
                            {m.district ? `-${m.district}` : ""}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </button>
                  </li>
                );
              })}
            </ul>
            {visible < filtered.length && (
              <button
                type="button"
                onClick={() => setVisible((v) => v + 60)}
                className="mx-auto mt-3 block rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
              >
                Load more ({filtered.length - visible})
              </button>
            )}
          </>
        )}
      </div>

      <RepIQModal open={!!active} rep={active} onClose={() => setActive(null)} />
    </div>
  );
};

const Chip = ({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <div
    onClick={onClick}
    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 transition ${
      active
        ? "border-accent bg-accent/15 text-foreground"
        : "border-border bg-card text-foreground"
    }`}
  >
    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
      {label}
    </span>
    {children}
  </div>
);
