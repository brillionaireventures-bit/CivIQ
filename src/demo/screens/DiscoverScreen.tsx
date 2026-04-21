import { useMemo, useState } from "react";
import { Search, MapPin, ChevronRight } from "lucide-react";
import { useDemo } from "../DemoContext";
import { partyBgClass, partyName, representatives } from "@/data/civiq";

export const DiscoverScreen = () => {
  const { setSelectedRepId, setTab } = useDemo();
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return representatives;
    return representatives.filter(
      (r) =>
        r.name.toLowerCase().includes(query) ||
        r.state.toLowerCase().includes(query) ||
        partyName(r.party).toLowerCase().includes(query)
    );
  }, [q]);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="px-5 pt-12 pb-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Discover
        </p>
        <h1 className="font-display text-2xl font-bold leading-tight">
          Find your representatives
        </h1>
      </header>

      {/* Search */}
      <div className="px-5 pb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Zip code, name, or state…"
            className="w-full rounded-xl border border-border bg-muted/40 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent focus:bg-background"
          />
        </div>
        <button
          onClick={() => setQ("GA")}
          className="mt-2 inline-flex items-center gap-1 text-xs text-secondary"
        >
          <MapPin className="h-3 w-3" /> Use my location (Atlanta, GA)
        </button>
      </div>

      {/* List */}
      <ul className="flex-1 space-y-2 overflow-y-auto px-3 pb-24">
        {results.map((r) => (
          <li key={r.id}>
            <button
              onClick={() => {
                setSelectedRepId(r.id);
                setTab("track");
              }}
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
    </div>
  );
};
