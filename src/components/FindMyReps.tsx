import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, MapPin, Navigation, AlertTriangle, CheckCircle2, Globe2 } from "lucide-react";
import { RepIQModal, type RepIQRep } from "@/components/RepIQModal";
import { z } from "zod";
import {
  fetchRepresentativesByAddress,
  fetchRepresentativesByCoords,
  fetchRepresentativesByZip,
  type LookupPrecision,
  type RepGroup,
  type RepLookupResult,
  type CivicOfficial,
  type CivicOffice,
  partyCode,
  PARTY_HEX,
} from "@/data/apiConfig";

const LEVEL_LABEL: Record<keyof RepGroup, string> = {
  federal: "Federal",
  state: "State",
  local: "Local",
};

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM",
  "NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA",
  "WV","WI","WY","AS","GU","MP","PR","VI",
];

const addressSchema = z.object({
  street: z.string().trim().min(3, "Street address is too short").max(120),
  city: z.string().trim().max(80).optional(),
  state: z.enum(US_STATES as [string, ...string[]], { message: "Pick a state" }),
  zip: z.string().regex(/^\d{5}(-\d{4})?$/, "ZIP must be 5 digits (or ZIP+4)"),
});

const zipSchema = z.string().regex(/^\d{5}$/, "ZIP must be 5 digits");

const partyLabelFull = { D: "Democrat", R: "Republican", I: "Independent" } as const;

type Mode = "address" | "zip";

export function FindMyReps() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("address");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [zip, setZip] = useState("");
  const [openGlobe, setOpenGlobe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [result, setResult] = useState<RepLookupResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeRep, setActiveRep] = useState<RepIQRep | null>(null);

  function reset() {
    setResult(null);
    setError(null);
  }

  async function runLookup(p: Promise<RepLookupResult>) {
    setLoading(true);
    reset();
    try {
      const r = await p;
      if (r.error) setError(r.error);
      setResult(r);
    } catch {
      setError("We couldn’t reach the lookup service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function onAddressSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = addressSchema.safeParse({ street, city: city || undefined, state: stateCode, zip });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your address");
      return;
    }
    runLookup(fetchRepresentativesByAddress(parsed.data as { street: string; city?: string; state: string; zip: string }));
  }

  function onZipSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = zipSchema.safeParse(zip);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid ZIP");
      return;
    }
    if (openGlobe) {
      navigate(`/world?zip=${parsed.data}`);
      return;
    }
    runLookup(fetchRepresentativesByZip(parsed.data));
  }

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setError("Geolocation isn't available in this browser.");
      return;
    }
    setGeoLoading(true);
    reset();
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setGeoLoading(false);
        runLookup(fetchRepresentativesByCoords(pos.coords.latitude, pos.coords.longitude));
      },
      (err) => {
        setGeoLoading(false);
        setError(err.code === err.PERMISSION_DENIED
          ? "Location permission denied — enter your address instead."
          : "Couldn't get your location — enter your address instead.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  const reps = result?.reps;
  const isEmpty = reps && reps.federal.length + reps.state.length + reps.local.length === 0;

  return (
    <div className="mx-auto mt-8 max-w-2xl">
      <div className="mb-3 flex items-center justify-between gap-3 text-[11px]">
        <div className="flex gap-1 rounded-full border border-border/60 bg-card p-1">
          <button
            type="button"
            onClick={() => { setMode("address"); reset(); }}
            className={`rounded-full px-3 py-1 font-semibold transition ${mode === "address" ? "bg-foreground text-background" : "text-muted-foreground"}`}
          >
            Address (exact)
          </button>
          <button
            type="button"
            onClick={() => { setMode("zip"); reset(); }}
            className={`rounded-full px-3 py-1 font-semibold transition ${mode === "zip" ? "bg-foreground text-background" : "text-muted-foreground"}`}
          >
            ZIP only
          </button>
        </div>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={geoLoading || loading}
          className="inline-flex items-center gap-1.5 rounded-full border border-border/60 px-3 py-1.5 font-semibold text-muted-foreground transition hover:text-foreground disabled:opacity-50"
        >
          {geoLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Navigation className="h-3 w-3" />}
          Use my location
        </button>
      </div>

      {mode === "address" ? (
        <form onSubmit={onAddressSubmit} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <div className="relative sm:col-span-12">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              autoComplete="address-line1"
              placeholder="Street address (e.g. 725 Boulevard SE)"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              className="w-full rounded-full border border-border bg-background/80 px-10 py-3 text-sm placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
            />
          </div>
          <input
            type="text"
            autoComplete="address-level2"
            placeholder="City (optional)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-full border border-border bg-background/80 px-4 py-3 text-sm placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:col-span-5"
          />
          <select
            value={stateCode}
            onChange={(e) => setStateCode(e.target.value)}
            className="rounded-full border border-border bg-background/80 px-4 py-3 text-sm focus:border-foreground focus:outline-none sm:col-span-3"
          >
            <option value="">State</option>
            {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="ZIP"
            value={zip}
            onChange={(e) => setZip(e.target.value.replace(/[^\d-]/g, "").slice(0, 10))}
            className="rounded-full border border-border bg-background/80 px-4 py-3 text-sm placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:col-span-2"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition hover:bg-foreground/90 disabled:opacity-50 sm:col-span-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Find
          </button>
        </form>
      ) : (
        <form onSubmit={onZipSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              inputMode="numeric"
              pattern="\d{5}"
              placeholder="Enter ZIP code"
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
      )}

      {mode === "zip" && (
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-[11px] text-muted-foreground">
            ZIP-only lookup can be wrong for ~10% of addresses near district boundaries. For an exact match, use Address mode.
          </p>
          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
            <input
              type="checkbox"
              checked={openGlobe}
              onChange={(e) => setOpenGlobe(e.target.checked)}
              className="h-3 w-3 accent-[#1D6FE8]"
            />
            <Globe2 className="h-3 w-3" />
            Skip list — open globe
          </label>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && !error && (
        <div className="mt-5 space-y-5">
          <PrecisionBanner
            precision={result.precision}
            matchedAddress={result.matchedAddress}
            district={result.district}
            state={result.state}
            splitDistricts={result.splitZip?.districts}
            onSwitchToAddress={() => { setMode("address"); reset(); }}
          />
          {zip && /^\d{5}/.test(zip) && (
            <button
              type="button"
              onClick={() => navigate(`/world?zip=${zip.slice(0, 5)}`)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              style={{ background: "#1D6FE8" }}
            >
              <Globe2 className="h-4 w-4" />
              View on the Globe
            </button>
          )}
          {isEmpty && !error && (
            <p className="text-xs text-muted-foreground">No representatives matched. Try a different address.</p>
          )}
          {reps && (["federal", "state", "local"] as (keyof RepGroup)[]).map((level) => {
            const items = reps[level];
            if (items.length === 0) return null;
            return (
              <section key={level}>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {LEVEL_LABEL[level]}
                </h3>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {items.map((r, i) => (
                    <RepCard key={`${level}-${i}`} office={r.office} official={r.official} onOpen={setActiveRep} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <RepIQModal open={!!activeRep} rep={activeRep} onClose={() => setActiveRep(null)} />
    </div>
  );
}

function PrecisionBanner({
  precision,
  matchedAddress,
  district,
  state,
  splitDistricts,
  onSwitchToAddress,
}: {
  precision?: LookupPrecision;
  matchedAddress?: string;
  district?: number | null;
  state?: string;
  splitDistricts?: number[];
  onSwitchToAddress: () => void;
}) {
  if (!precision) return null;
  const label = state && district != null ? `${state}-${district}` : state ?? "";
  if (precision === "exact" || precision === "coords") {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 text-xs">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <div>
          <p className="font-semibold text-emerald-700 dark:text-emerald-400">
            Exact match {label && `— ${label}`}
          </p>
          {matchedAddress && <p className="mt-0.5 text-muted-foreground">{matchedAddress}</p>}
          {precision === "coords" && <p className="mt-0.5 text-muted-foreground">Resolved from your device location.</p>}
        </div>
      </div>
    );
  }
  if (precision === "split_zip") {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/5 p-3 text-xs">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div className="flex-1">
          <p className="font-semibold text-amber-700 dark:text-amber-400">
            This ZIP spans {splitDistricts?.length ?? "multiple"} congressional districts
            {splitDistricts && splitDistricts.length > 0 && ` (${splitDistricts.map((d) => `${state}-${d}`).join(", ")})`}
          </p>
          <p className="mt-0.5 text-muted-foreground">
            Showing the dominant district. For an exact match,{" "}
            <button onClick={onSwitchToAddress} className="font-semibold underline underline-offset-2 hover:text-foreground">
              enter your full street address
            </button>.
          </p>
        </div>
      </div>
    );
  }
  // zip_single
  return (
    <div className="flex items-start gap-2 rounded-xl border border-border/60 bg-card p-3 text-xs">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div>
        <p className="font-semibold">ZIP match {label && `— ${label}`}</p>
        <p className="mt-0.5 text-muted-foreground">
          This ZIP maps to a single congressional district.
        </p>
      </div>
    </div>
  );
}

function deriveChamber(officeName: string): "House" | "Senate" | null {
  const n = officeName.toLowerCase();
  if (n.includes("senate") || n.includes("senator")) return "Senate";
  if (n.includes("house") || n.includes("representative")) return "House";
  return null;
}

function RepCard({
  office,
  official,
  onOpen,
}: {
  office: CivicOffice;
  official: CivicOfficial;
  onOpen: (r: RepIQRep) => void;
}) {
  const p = partyCode(official.party);
  const color = PARTY_HEX[p];
  const handleOpen = () =>
    onOpen({
      name: official.name,
      photo: official.photoUrl ?? null,
      party: official.party ?? null,
      bioguideId: official.bioguideId ?? null,
      officeName: office.name,
      chamber: deriveChamber(office.name),
    });

  return (
    <li>
      <button
        type="button"
        onClick={handleOpen}
        className="flex w-full items-center gap-3 rounded-xl border border-border/60 bg-card p-3 text-left transition hover:border-accent/60 hover:shadow-soft"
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
            className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold text-primary-foreground"
            style={{ backgroundColor: color }}
          >
            {official.name?.[0] ?? "?"}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{official.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">{office.name}</p>
          {official.party && (
            <span
              className="mt-1 inline-flex rounded-full px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground"
              style={{ backgroundColor: color }}
            >
              {partyLabelFull[p]}
            </span>
          )}
        </div>
      </button>
    </li>
  );
}
