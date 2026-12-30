import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X, ChevronRight } from "lucide-react";
import { useDemo } from "../DemoContext";
import { NewsLink } from "@/components/news/NewsLink";
import { getNewsByTopic, searchText } from "@/services/newsService";
import { bills, partyBgClass, partyName, representatives } from "@/data/civiq";

export const SearchOverlay = ({ onClose }: { onClose: () => void }) => {
  const { openRepIQ, setTab } = useDemo();
  const [q, setQ] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const query = q.trim().toLowerCase();
  const reps = useMemo(
    () =>
      query
        ? representatives.filter(
            (r) =>
              r.name.toLowerCase().includes(query) ||
              r.state.toLowerCase().includes(query),
          ).slice(0, 5)
        : [],
    [query],
  );
  const billHits = useMemo(
    () =>
      query
        ? bills.filter(
            (b) =>
              b.title.toLowerCase().includes(query) ||
              b.number.toLowerCase().includes(query),
          ).slice(0, 5)
        : [],
    [query],
  );
  // Wait for a pause in typing before asking the database.
  const [newsQuery, setNewsQuery] = useState("");
  useEffect(() => {
    const t = window.setTimeout(() => setNewsQuery(searchText(query)), 300);
    return () => window.clearTimeout(t);
  }, [query]);
  const newsSearch = useQuery({
    queryKey: ["news", "search", newsQuery],
    queryFn: () => getNewsByTopic(newsQuery, 5),
    enabled: newsQuery.length >= 2,
    staleTime: 5 * 60 * 1000,
  });
  const searchingNews = query.length >= 2 && (newsSearch.isFetching || newsQuery !== searchText(query));
  const newsHits = query && newsQuery.length >= 2 ? newsSearch.data ?? [] : [];

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background">
      <div className="flex items-center gap-2 border-b border-border px-3 pb-3 pt-12">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search reps, bills, news…"
            className="w-full rounded-xl border border-border bg-muted/40 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent focus:bg-background"
          />
        </div>
        <button
          onClick={onClose}
          aria-label="Close search"
          className="rounded-full p-2 text-muted-foreground hover:bg-muted"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-6 pt-3">
        {!query && (
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Search representatives, bills, or news.
          </p>
        )}

        {reps.length > 0 && (
          <Section title="Representatives">
            {reps.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  openRepIQ({
                    name: r.name,
                    photo: r.photo,
                    party: r.party,
                    chamber: r.chamber,
                    state: r.state,
                    district: r.district,
                    demoRepId: r.id,
                  });
                  onClose();
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left"
              >
                <img src={r.photo} alt={r.name} className="h-10 w-10 rounded-full object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">{r.name}</p>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${partyBgClass(r.party)}`}>
                      {partyName(r.party)}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{r.chamber} · {r.state}</span>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}
          </Section>
        )}

        {billHits.length > 0 && (
          <Section title="Bills">
            {billHits.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  setTab("track");
                  onClose();
                }}
                className="block w-full rounded-xl border border-border bg-card p-3 text-left"
              >
                <p className="text-xs font-bold text-muted-foreground">{b.number}</p>
                <p className="text-sm font-semibold">{b.title}</p>
              </button>
            ))}
          </Section>
        )}

        {newsHits.length > 0 && (
          <Section title="News">
            {newsHits.map((n) => (
              <NewsLink
                key={n.key}
                id={n.key}
                url={n.url}
                source={n.source.name}
                className="block rounded-xl border border-border bg-card p-3"
              >
                <p className="text-[11px] font-semibold text-muted-foreground">{n.source.name}</p>
                <p className="text-sm font-semibold">{n.title}</p>
              </NewsLink>
            ))}
          </Section>
        )}

        {query && !searchingNews && reps.length + billHits.length + newsHits.length === 0 && (
          <p className="mt-8 text-center text-sm text-muted-foreground">No results.</p>
        )}
      </div>
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mb-4">
    <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
      {title}
    </p>
    <div className="space-y-2">{children}</div>
  </section>
);
