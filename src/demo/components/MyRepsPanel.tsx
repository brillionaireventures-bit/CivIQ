import { useEffect, useState } from "react";
import { Search, MapPin, ChevronRight, Loader2 } from "lucide-react";
import { useDemo } from "../DemoContext";
import { getRep } from "@/data/civiq";
import {
  fetchRepresentativesByZip,
  partyCode,
  PARTY_HEX,
  type CivicOfficial,
  type CivicOffice,
} from "@/data/apiConfig";
import { RepIQModal, type RepIQRep } from "@/components/RepIQModal";

const partyLabelFull = { D: "Democrat", R: "Republican", I: "Independent" } as const;
const ZIP_KEY = "civiq:my-reps-zip";

function deriveChamber(officeName: string): "House" | "Senate" | null {
  const n = officeName.toLowerCase();
  if (n.includes("senate") || n.includes("senator")) return "Senate";
  if (n.includes("house") || n.includes("representative")) return "House";
  return null;
}

export const MyRepsPanel = () => {
  const { trackedRepIds } = useDemo();
  const [activeRep, setActiveRep] = useState<RepIQRep | null>(null);
  const [zip, setZip] = useState("");
  const [submittedZip, setSubmittedZip] = useState<string | null>(null);
  const [reps, setReps] = useState<{ office: CivicOffice; official: CivicOfficial }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hydrate from localStorage on mount.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(ZIP_KEY);
      if (saved && /^\d{5}$/.test(saved)) {
        setZip(saved);
        runLookup(saved);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runLookup = async (z: string) => {
    setLoading(true);
    setError(null);
    setSubmittedZip(z);
    try {
      const result = await fetchRepresentativesByZip(z);
      const federal = result.reps.federal;
      setReps(federal);
      if (federal.length === 0) {
        setError("Couldn't find reps for that ZIP — try another 5-digit U.S. ZIP.");
      } else {
        try {
          localStorage.setItem(ZIP_KEY, z);
        } catch {}
      }
    } catch {
      setError("Lookup failed — check your connection and try again.");
      setReps([]);
    } finally {
      setLoading(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = zip.trim();
    if (!/^\d{5}$/.test(trimmed)) {
      setError("Enter a 5-digit ZIP code.");
      return;
    }
    runLookup(trimmed);
  };

  const reset = () => {
    setSubmittedZip(null);
    setReps([]);
    setError(null);
    setZip("");
    try {
      localStorage.removeItem(ZIP_KEY);
    } catch {}
  };

  const trackedReps = trackedRepIds.map(getRep).filter(Boolean) as ReturnType<typeof getRep>[];

  // Empty state — no ZIP submitted yet.
  if (!submittedZip) {
    return (
      <div className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-sm px-5 pt-8">
          <div className="mb-4 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-accent/15 text-accent">
              <MapPin className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold">Find your reps</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter your ZIP code to see the federal reps for your district.
            </p>
          </div>
          <form onSubmit={submit} className="space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={zip}
                onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
                inputMode="numeric"
                pattern="\d{5}"
                placeholder="ZIP code"
                className="w-full rounded-xl border border-border bg-card py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent"
              />
            </div>
            <button
              type="submit"
              disabled={zip.length !== 5 || loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background transition disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Find my reps
            </button>
            <button
              type="button"
              onClick={() => {
                setZip("30314");
                runLookup("30314");
              }}
              className="inline-flex w-full items-center justify-center gap-1 text-xs text-muted-foreground"
            >
              Try Atlanta, GA (30314)
            </button>
            {error && (
              <p className="text-center text-xs text-destructive">{error}</p>
            )}
          </form>

          {trackedReps.length > 0 && (
            <section className="mt-6">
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
        </div>
        <RepIQModal open={!!activeRep} rep={activeRep} onClose={() => setActiveRep(null)} />
      </div>
    );
  }

  // Results state.
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-5 pb-2 pt-1">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            ZIP {submittedZip}
          </p>
          <p className="text-sm font-semibold">Your representatives</p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="text-xs font-semibold text-accent hover:opacity-80"
        >
          Change ZIP
        </button>
      </div>

      <div className="px-3 pb-4">
        {loading && (
          <div className="flex items-center justify-center py-6 text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
          </div>
        )}
        {!loading && error && (
          <div className="mx-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        {!loading && reps.length > 0 && (
          <ul className="space-y-2 px-2">
            {reps.map(({ office, official }) => (
              <li key={`${office.divisionId}-${official.name}`}>
                <RepCard official={official} office={office} onOpen={setActiveRep} />
              </li>
            ))}
          </ul>
        )}

        {trackedReps.length > 0 && (
          <section className="mt-4 px-2">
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
