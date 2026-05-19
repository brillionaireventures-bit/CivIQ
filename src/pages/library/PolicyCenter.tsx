import { CivipediaBackBar } from "@/components/library/CivipediaBackBar";
import { useEffect, useState } from "react";
import { Loader2, ExternalLink } from "lucide-react";
import { fetchRecentExecutiveOrders, type ExecutiveOrder } from "@/data/apiConfig";
import { POLICIES } from "@/data/library/policies";
import { Breadcrumbs } from "@/components/library/Breadcrumbs";
import { FloatingBackButton } from "@/components/library/FloatingBackButton";


export default function PolicyCenter() {
  const [orders, setOrders] = useState<ExecutiveOrder[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchRecentExecutiveOrders(5)
      .then((data) => { if (active) setOrders(data); })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Failed to load"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <CivipediaBackBar />
      <div className="container max-w-4xl py-12">
        <Breadcrumbs
          className="mb-6"
          items={[
            { label: "Home", to: "/" },
            { label: "Civipedia", to: "/civipedia" },
            { label: "Policy Center" },
          ]}
        />
        <header className="mb-8">
          <p className="text-xs uppercase tracking-widest text-accent">CivIQ Library</p>
          <h1 className="mt-2 text-4xl font-bold">Policy Center</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Live executive orders from the Federal Register, plus a curated archive of major policy.
          </p>
        </header>

        <section className="mb-12">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-xl font-semibold">Live Executive Orders</h2>
            <span className="text-xs text-muted-foreground">Source: federalregister.gov</span>
          </div>

          {loading && (
            <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-card/40 p-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading recent executive orders…
            </div>
          )}

          {!loading && (error || !orders || orders.length === 0) && (
            <div className="rounded-lg border border-border/60 bg-card/40 p-6 text-sm text-muted-foreground">
              Couldn't load live executive orders — see the static archive below.
            </div>
          )}

          {!loading && orders && orders.length > 0 && (
            <ul className="space-y-3">
              {orders.map((eo) => (
                <li key={eo.documentNumber} className="rounded-lg border border-border/60 bg-card/40 p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold text-accent">
                      {eo.executiveOrderNumber ? `EO ${eo.executiveOrderNumber}` : "Executive Order"}
                    </p>
                    <p className="text-xs text-muted-foreground">{eo.signingDate}</p>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-foreground">{eo.title}</h3>
                  {eo.president && (
                    <p className="mt-1 text-xs text-muted-foreground">President {eo.president}</p>
                  )}
                  {eo.htmlUrl && (
                    <a
                      href={eo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      View on federalregister.gov <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="text-xl font-semibold">Policy Archive</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {/* TODO: paste content here */}
            {POLICIES.length} curated policies loaded.
          </p>
        </section>
      </div>
      <FloatingBackButton />
    </div>

  );
}
