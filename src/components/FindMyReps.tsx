import { useState } from "react";
import { Loader2, MapPin, ExternalLink } from "lucide-react";
import {
  fetchRepresentativesByZip,
  type RepGroup,
  type CivicOfficial,
  type CivicOffice,
} from "@/data/apiConfig";
import { FallbackBanner } from "@/components/FallbackBanner";

const LEVEL_LABEL: Record<keyof RepGroup, string> = {
  federal: "Federal",
  state: "State",
  local: "Local",
};

function partyHex(party?: string): string {
  const p = (party ?? "").toLowerCase();
  if (p.startsWith("democrat")) return "#1D6FE8";
  if (p.startsWith("republican")) return "#E84040";
  return "#F0A500";
}

export function FindMyReps() {
  const [zip, setZip] = useState("");
  const [loading, setLoading] = useState(false);
  const [reps, setReps] = useState<RepGroup | null>(null);
  const [usedFallback, setUsedFallback] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{5}$/.test(zip.trim())) return;
    setLoading(true);
    setUsedFallback(false);
    const r = await fetchRepresentativesByZip(zip.trim());
    const isEmpty = r.federal.length + r.state.length + r.local.length === 0;
    if (isEmpty) setUsedFallback(true);
    setReps(r);
    setLoading(false);
  }

  return (
    <div className="mx-auto mt-8 max-w-2xl">
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="zip">Find My Representatives</label>
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="zip"
            type="text"
            inputMode="numeric"
            pattern="\d{5}"
            placeholder="Find My Representatives — enter ZIP code"
            value={zip}
            onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
            className="w-full rounded-full border border-border bg-background/80 px-10 py-3 text-sm placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading || zip.length !== 5}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition hover:bg-foreground/90 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Find
        </button>
      </form>

      {reps && (
        <div className="mt-5 space-y-5">
          {usedFallback && <FallbackBanner message="No matches — showing cached data" />}
          {(["federal", "state", "local"] as (keyof RepGroup)[]).map((level) => {
            const items = reps[level];
            if (items.length === 0) return null;
            return (
              <section key={level}>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {LEVEL_LABEL[level]}
                </h3>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {items.map((r, i) => (
                    <RepCard key={`${level}-${i}`} office={r.office} official={r.official} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function RepCard({ office, official }: { office: CivicOffice; official: CivicOfficial }) {
  const color = partyHex(official.party);
  return (
    <li
      className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-3"
      style={{ borderLeft: `4px solid ${color}` }}
    >
      {official.photoUrl ? (
        <img
          src={official.photoUrl}
          alt={official.name}
          className="h-12 w-12 rounded-full object-cover ring-1 ring-border"
          onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
        />
      ) : (
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold text-white"
          style={{ backgroundColor: color }}
        >
          {official.name?.[0] ?? "?"}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{official.name}</p>
        <p className="truncate text-[11px] text-muted-foreground">{office.name}</p>
        {official.party && (
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {official.party}
          </p>
        )}
      </div>
      {official.urls?.[0] && (
        <a
          href={official.urls[0]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-foreground"
          aria-label="Official website"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      )}
    </li>
  );
}
