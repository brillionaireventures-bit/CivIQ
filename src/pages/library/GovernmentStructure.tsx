import { CivipediaBackBar } from "@/components/library/CivipediaBackBar";
import { Scale, Landmark, Gavel, ArrowRight } from "lucide-react";

const billSteps = [
  "A bill is introduced in the House or Senate.",
  "Referred to the relevant committee for hearings and markup.",
  "Voted on by the full chamber where it was introduced.",
  "If passed, sent to the other chamber, which repeats committee + floor vote.",
  "Differences resolved in conference committee; both chambers re-vote on the unified text.",
  "Sent to the President: sign into law, veto, or take no action for 10 days.",
  "Congress can override a veto with a two-thirds vote in both chambers.",
];

const checks = [
  { from: "Legislative", to: "Executive", text: "Override vetoes, confirm appointments, impeach the President, control funding." },
  { from: "Legislative", to: "Judicial", text: "Confirm judges, set court jurisdiction, propose constitutional amendments." },
  { from: "Executive", to: "Legislative", text: "Veto legislation, call special sessions, recommend laws." },
  { from: "Executive", to: "Judicial", text: "Nominate federal judges and Supreme Court justices, grant pardons." },
  { from: "Judicial", to: "Legislative", text: "Strike down unconstitutional laws via judicial review." },
  { from: "Judicial", to: "Executive", text: "Rule executive actions unconstitutional, preside over impeachment trials." },
];

function Branch({ icon: Icon, title, color, children }: { icon: typeof Scale; title: string; color: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border/60 bg-card/40 p-6">
      <div className="flex items-center gap-3">
        <div className={`rounded-lg ${color} p-2`}>
          <Icon className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-semibold">{title}</h2>
      </div>
      <div className="mt-4 space-y-3 text-sm text-muted-foreground">{children}</div>
    </section>
  );
}

export default function GovernmentStructure() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <CivipediaBackBar />
      <div className="container max-w-5xl py-12">
        <header className="mb-10">
          <p className="text-xs uppercase tracking-widest text-accent">CivIQ Library</p>
          <h1 className="mt-2 text-4xl font-bold">The Structure of Government</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Three coequal branches, each with the power to check the others. Here's how American government is organized.
          </p>
        </header>

        <div className="grid gap-5 md:grid-cols-3">
          <Branch icon={Landmark} title="Legislative" color="bg-accent/15 text-accent">
            <div>
              <h3 className="font-semibold text-foreground">Senate</h3>
              <p>100 members · 2 per state · 6-year terms</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">House of Representatives</h3>
              <p>435 members · proportional by population · 2-year terms</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Powers</h3>
              <p>Make laws, control the federal budget, declare war, confirm appointments, and impeach federal officials.</p>
            </div>
          </Branch>

          <Branch icon={Scale} title="Executive" color="bg-accent/15 text-accent">
            <div>
              <h3 className="font-semibold text-foreground">President</h3>
              <p>Commander in chief; signs or vetoes legislation; sets foreign policy.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Vice President</h3>
              <p>President of the Senate; first in line of succession.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Cabinet</h3>
              <p>15 department secretaries confirmed by the Senate.</p>
            </div>
          </Branch>

          <Branch icon={Gavel} title="Judicial" color="bg-accent/15 text-accent">
            <div>
              <h3 className="font-semibold text-foreground">Supreme Court</h3>
              <p>9 justices · lifetime appointments.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Circuit Courts</h3>
              <p>13 federal courts of appeals.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">District Courts</h3>
              <p>94 federal district trial courts.</p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Power</h3>
              <p>Interpret the Constitution and strike down unconstitutional laws (judicial review).</p>
            </div>
          </Branch>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold">Checks and Balances</h2>
          <p className="mt-1 text-sm text-muted-foreground">How each branch limits the others.</p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {checks.map((c, i) => (
              <div key={i} className="rounded-lg border border-border/60 bg-card/40 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                  <span>{c.from}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>{c.to}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{c.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold">How a Bill Becomes a Law</h2>
          <ol className="mt-5 space-y-3">
            {billSteps.map((step, i) => (
              <li key={i} className="flex gap-4 rounded-lg border border-border/60 bg-card/40 p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-sm font-bold text-accent">
                  {i + 1}
                </span>
                <p className="text-sm text-muted-foreground">{step}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
