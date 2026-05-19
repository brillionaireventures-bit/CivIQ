import { CivipediaBackBar } from "@/components/library/CivipediaBackBar";
import { CURRENT_CABINET, SUPREME_COURT_JUSTICES } from "@/data/library/presidents";

interface Official {
  role: string;
  name: string;
  detail?: string;
}

const SENATE_LEADERSHIP: Official[] = [
  { role: "Majority Leader", name: "John Thune", detail: "R-SD · since January 2025" },
  { role: "Minority Leader", name: "Chuck Schumer", detail: "D-NY · since January 2021" },
  { role: "President Pro Tempore", name: "Chuck Grassley", detail: "R-IA" },
];

const HOUSE_LEADERSHIP: Official[] = [
  { role: "Speaker", name: "Mike Johnson", detail: "R-LA · since October 2023" },
  { role: "Majority Leader", name: "Steve Scalise", detail: "R-LA" },
  { role: "Minority Leader", name: "Hakeem Jeffries", detail: "D-NY · since January 2023" },
];

const INDEPENDENT_AGENCIES: Official[] = [
  { role: "Federal Reserve Chair", name: "Jerome Powell", detail: "since February 2018" },
  { role: "FBI Director", name: "Kash Patel", detail: "since February 2025" },
  { role: "CIA Director", name: "John Ratcliffe", detail: "since January 2025" },
  { role: "Comptroller General", name: "Gene Dodaro", detail: "since November 2008" },
];

function Card({ official }: { official: Official }) {
  return (
    <div className="rounded-lg border border-border/60 bg-card/40 p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">{official.role}</p>
      <p className="mt-1 text-base font-semibold text-foreground">{official.name}</p>
      {official.detail && <p className="mt-0.5 text-xs text-muted-foreground">{official.detail}</p>}
    </div>
  );
}

function Group({ title, people }: { title: string; people: Official[] }) {
  if (people.length === 0) {
    return (
      <section>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">No data loaded yet.</p>
      </section>
    );
  }
  return (
    <section>
      <h3 className="text-lg font-semibold">{title}</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {people.map((p) => <Card key={p.role + p.name} official={p} />)}
      </div>
    </section>
  );
}

export default function GovernmentDirectory() {
  const cabinet: Official[] = CURRENT_CABINET.map((c) => ({
    role: c.role,
    name: c.name,
    detail: [c.party, c.since && `since ${c.since}`].filter(Boolean).join(" · ") || undefined,
  }));

  const justices: Official[] = SUPREME_COURT_JUSTICES.map((j) => ({
    role: j.role,
    name: j.name,
    detail: [j.appointedBy && `appointed by ${j.appointedBy}`, j.appointedYear].filter(Boolean).join(" · ") || undefined,
  }));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <CivipediaBackBar />
      <div className="container max-w-5xl py-12">
        <header className="mb-10">
          <p className="text-xs uppercase tracking-widest text-accent">CivIQ Library</p>
          <h1 className="mt-2 text-4xl font-bold">Government Directory</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Who currently holds power across the legislative, executive, and judicial branches.
          </p>
        </header>

        <div className="space-y-12">
          <div>
            <h2 className="text-2xl font-semibold">Legislative Branch</h2>
            <div className="mt-5 space-y-8">
              <Group title="Senate Leadership" people={SENATE_LEADERSHIP} />
              <Group title="House Leadership" people={HOUSE_LEADERSHIP} />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-semibold">Executive Branch</h2>
            <div className="mt-5">
              <Group title="The Cabinet" people={cabinet} />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-semibold">Judicial Branch</h2>
            <div className="mt-5">
              <Group title="Supreme Court Justices" people={justices} />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-semibold">Independent Agencies</h2>
            <div className="mt-5">
              <Group title="Key Agency Leaders" people={INDEPENDENT_AGENCIES} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
