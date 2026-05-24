import { useEffect, useMemo, useRef, useState } from "react";
import { Search, MapPin, ChevronRight, Loader2 } from "lucide-react";
import { useDemo } from "../DemoContext";
import { partyBgClass, representatives, getRep } from "@/data/civiq";
import {
  fetchAllMembers,
  fetchRepresentativesByZip,
  partyCode,
  PARTY_HEX,
  type CongressMember,
  type CivicOfficial,
  type CivicOffice,
} from "@/data/apiConfig";
import { RepIQModal, type RepIQRep } from "@/components/RepIQModal";

const partyLabelFull = { D: "Democrat", R: "Republican", I: "Independent" } as const;

function deriveChamber(officeName: string): "House" | "Senate" | null {
  const n = officeName.toLowerCase();
  if (n.includes("senate") || n.includes("senator")) return "Senate";
  if (n.includes("house") || n.includes("representative")) return "House";
  return null;
}

export const MyRepsPanel = () => {
  const { trackedRepIds } = useDemo();
  const [activeRep, setActiveRep] = useState<RepIQRep | null>(null);
  const [q, setQ] = useState("");
  const [allMembers, setAllMembers] = useState<CongressMember[]>([]);
  const [zipReps, setZipReps] = useState<{ office: CivicOffice; official: CivicOfficial }[]>([]);
  const [zipLoading, setZipLoading] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);
  const [zipQueried, setZipQueried] = useState<string | null>(null);

  useEffect(() => {
    fetchAllMembers().then(setAllMembers).catch(() => setAllMembers([]));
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
      const reps = result.reps.federal;
      setZipReps(reps);
      setZipQueried(zip);
      if (reps.length === 0) {
        setZipError("Couldn't find reps for that ZIP — try another 5-digit U.S. ZIP.");
      }
      setZipLoading(false);
    }, 350);
    return () => clearTimeout(t);
  }, [q, isZip]);

  const textResults = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query || isZip) return [] as CongressMember[];
    return allMembers
      .filter(
        (m) =>
          m.name.toLowerCase().includes(query) ||
          m.state.toLowerCase().includes(query) ||
          (m.partyName ?? "").toLowerCase().includes(query),
      )
      .slice(0, 50);
  }, [q, isZip, allMembers]);

  const showDemoList = !q.trim();
  const trackedReps = trackedRepIds.map(getRep).filter(Boolean) as ReturnType<typeof getRep>[];

  return (
    <div className="flex flex-col">
      {/* Search */}
      <div className="px-5 pb-3 pt-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            inputMode="search"
            placeholder="Enter ZIP code, name, or state…"
            className="w-full rounded-xl border border-border bg-muted/40 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent focus:bg-background"
          />
        </div>
        <button
          onClick={() => setQ("30314")}
          className="mt-2 inline-flex items-center gap-1 text-xs text-secondary"
        >
          <MapPin className="h-3 w-3" /> Try Atlanta, GA (30314)
        </button>
      </div>

      <div className="px-3">
        {/* Tracked reps */}
        {showDemoList && trackedReps.length > 0 && (
          <section className="mb-3 px-2">
            <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Tracked reps
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {trackedReps.map((r) => (
                <button
                  key={r!.id}
                  type="button"
                  onClick={() =>
                    setActiveRep({
                      name: r!.name,
                      photo: r!.photo,
                      party: r!.party,
                      chamber: r!.chamber,
                      state: r!.state,
                      district: r!.district,
                      demoRepId: r!.id,
                    })
                  }
                  className="flex shrink-0 flex-col items-center gap-1 rounded-xl bg-muted/40 p-2 text-center w-20"
                >
                  <img
                    src={r!.photo}
                    alt={r!.name}
                    width={40}
                    height={40}
                    loading="lazy"
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <span className="text-[10px] font-medium leading-tight">
                    {r!.name.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ZIP results */}
        {isZip && (
          <section className="mb-3 px-2">
            <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {zipLoading
                ? `Looking up ZIP ${q.trim()}…`
                : zipQueried
                  ? `Your representatives for ZIP ${zipQueried}`
                  : `Your representatives`}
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
              <ul className="space-y-2">
                {zipReps.map(({ office, official }) => (
                  <li key={`${office.divisionId}-${official.name}`}>
                    <RepCard official={official} office={office} onOpen={setActiveRep} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Name/state text results */}
        {!isZip && q.trim() && (
          <section className="px-2">
            <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {textResults.length} {textResults.length === 1 ? "match" : "matches"}
            </p>
            {textResults.length === 0 ? (
              <p className="px-1 text-sm text-muted-foreground">
                No matches. Try a 5-digit ZIP, a last name, or a state abbreviation.
              </p>
            ) : (
              <ul className="space-y-2">
                {textResults.map((m) => (
                  <li key={m.bioguideId}>
                    <MemberCard member={m} onOpen={setActiveRep} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Default demo list */}
        {showDemoList && (
          <section className="px-2">
            <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Featured representatives
            </p>
            <ul className="space-y-2">
              {representatives.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveRep({
                        name: r.name,
                        photo: r.photo,
                        party: r.party,
                        chamber: r.chamber,
                        state: r.state,
                        district: r.district,
                        demoRepId: r.id,
                      })
                    }
                    className="group flex w-full items-center gap-3 rounded-xl border border-border/60 bg-card p-3 text-left transition-all hover:border-accent/60 hover:shadow-soft"
                  >
                    <img
                      src={r.photo}
                      alt={r.name}
                      width={48}
                      height={48}
                      loading="lazy"
                      className="h-12 w-12 rounded-full object-cover ring-1 ring-border"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-semibold leading-tight">{r.name}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${partyBgClass(r.party)}`}
                        >
                          {r.party}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {r.chamber} · {r.state}
                          {r.district ? `-${r.district}` : ""}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <RepIQModal open={!!activeRep} rep={activeRep} onClose={() => setActiveRep(null)} />
    </div>
  );
};

function RepCard({
  official,
  office,
  onOpen,
}: {
  official: CivicOfficial;
  office: CivicOffice;
  onOpen: (r: RepIQRep) => void;
}) {
  const p = partyCode(official.party);
  const color = PARTY_HEX[p];
  return (
    <button
      type="button"
      onClick={() =>
        onOpen({
          name: official.name,
          photo: official.photoUrl ?? null,
          party: official.party ?? p,
          bioguideId: official.bioguideId ?? null,
          officeName: office.name,
          chamber: deriveChamber(office.name),
        })
      }
      className="group flex w-full items-center gap-3 rounded-xl border border-border/60 bg-card p-3 text-left transition-all hover:border-accent/60 hover:shadow-soft"
    >
      <img
        src={official.photoUrl ?? "/placeholder.svg"}
        alt={official.name}
        width={48}
        height={48}
        loading="lazy"
        onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.svg")}
        className="h-12 w-12 rounded-full object-cover ring-1 ring-border"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold leading-tight">{official.name}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white"
            style={{ backgroundColor: color }}
          >
            {partyLabelFull[p]}
          </span>
          <span className="text-[11px] text-muted-foreground">{office.name}</span>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
    </button>
  );
}

function MemberCard({
  member,
  onOpen,
}: {
  member: CongressMember;
  onOpen: (r: RepIQRep) => void;
}) {
  const p = partyCode(member.partyName);
  const color = PARTY_HEX[p];
  const ch: "House" | "Senate" = (member.terms?.item?.[0]?.chamber ?? "")
    .toLowerCase()
    .includes("senate")
    ? "Senate"
    : "House";
  return (
    <button
      type="button"
      onClick={() =>
        onOpen({
          name: member.name,
          photo: member.depiction?.imageUrl ?? null,
          party: member.partyName ?? p,
          state: member.state,
          district: member.district ?? null,
          chamber: ch,
          bioguideId: member.bioguideId,
        })
      }
      className="group flex w-full items-center gap-3 rounded-xl border border-border/60 bg-card p-3 text-left transition-all hover:border-accent/60 hover:shadow-soft"
    >
      <img
        src={member.depiction?.imageUrl ?? "/placeholder.svg"}
        alt={member.name}
        width={48}
        height={48}
        loading="lazy"
        onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.svg")}
        className="h-12 w-12 rounded-full object-cover ring-1 ring-border"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold leading-tight">{member.name}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white"
            style={{ backgroundColor: color }}
          >
            {partyLabelFull[p]}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {ch} · {member.state}
            {member.district ? `-${member.district}` : ""}
          </span>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
    </button>
  );
}
