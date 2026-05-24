import { Award, Bell, ChevronRight, Settings, Sparkles } from "lucide-react";
import { useDemo } from "../DemoContext";
import { getRep, guides } from "@/data/civiq";

export const ProfileScreen = () => {
  const { trackedRepIds, completedGuides, openRepIQ } = useDemo();
  const civicScore = Math.min(
    100,
    trackedRepIds.length * 15 + completedGuides.length * 12
  );

  return (
    <div className="flex h-full flex-col">
      <header className="bg-ink px-5 pt-12 pb-6 text-background">
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">
          Your civic profile
        </p>
        <div className="mt-2 flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent font-display text-xl font-bold text-accent-foreground">
            CC
          </div>
          <div>
            <h1 className="font-display text-xl font-bold">Cameron Cannon</h1>
            <p className="text-xs opacity-70">Atlanta, GA · GA-5 · Joined Apr 2026</p>
          </div>
        </div>
        <div className="mt-4 rounded-xl bg-background/10 p-3 backdrop-blur">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
              Civic engagement score
            </span>
            <span className="font-display text-xl font-bold">{civicScore}</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-background/20">
            <div className="h-full bg-gold" style={{ width: `${civicScore}%` }} />
          </div>
          <p className="mt-2 text-[11px] opacity-70">
            Track reps + finish guides to grow your score.
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 pb-24">
        {/* Badges */}
        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Badges
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <Badge emoji="📜" label="First Guide" earned={completedGuides.length >= 1} />
            <Badge emoji="🏛" label="Civic 6/6" earned={completedGuides.length >= 6} />
            <Badge emoji="🔔" label="Tracker" earned={trackedRepIds.length >= 1} />
          </div>
        </section>

        {/* Tracked reps */}
        <section>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Tracking ({trackedRepIds.length})
          </h3>
          {trackedRepIds.length === 0 ? (
            <p className="rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground">
              You're not tracking anyone yet. Tap the bell on a representative.
            </p>
          ) : (
            <ul className="space-y-2">
              {trackedRepIds.map((id) => {
                const rep = getRep(id);
                if (!rep) return null;
                return (
                  <li key={id}>
                    <button
                      onClick={() =>
                        openRepIQ({
                          name: rep.name,
                          photo: rep.photo,
                          party: rep.party,
                          chamber: rep.chamber,
                          state: rep.state,
                          district: rep.district,
                          demoRepId: rep.id,
                        })
                      }
                      className="flex w-full items-center gap-3 rounded-xl border border-border/60 bg-card p-2.5"
                    >
                      <img
                        src={rep.photo}
                        alt={rep.name}
                        width={36}
                        height={36}
                        loading="lazy"
                        className="h-9 w-9 rounded-full object-cover"
                      />
                      <div className="flex-1 text-left">
                        <p className="text-sm font-semibold leading-tight">
                          {rep.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {rep.chamber} · {rep.state}
                        </p>
                      </div>
                      <Bell className="h-4 w-4 text-accent" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Premium upsell */}
        <section className="rounded-xl bg-ink p-4 text-background">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
              CivIQ Premium
            </p>
          </div>
          <h3 className="mt-1 font-display text-base font-bold">
            $4.99/mo · vote alerts + bipartisan analytics
          </h3>
          <p className="mt-1 text-[12px] opacity-80">
            Real-time push when your reps vote. Compare voting records side-by-side.
          </p>
          <button className="mt-3 w-full rounded-xl bg-accent py-2.5 text-sm font-semibold text-accent-foreground">
            Try free for 14 days
          </button>
        </section>

        <section>
          <ul className="divide-y divide-border rounded-xl border border-border/60 bg-card text-sm">
            <Row icon={Award} label={`Guides completed: ${completedGuides.length}/${guides.length}`} />
            <Row icon={Bell} label="Vote alert preferences" />
            <Row icon={Settings} label="Settings" />
          </ul>
        </section>

        {/* Legal */}
        <section className="pt-2 text-center">
          <div className="flex items-center justify-center gap-3 text-[11px] text-muted-foreground">
            <a href="/terms" target="_blank" rel="noreferrer" className="underline">Terms</a>
            <span>·</span>
            <a href="/privacy" target="_blank" rel="noreferrer" className="underline">Privacy</a>
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">
            © 2026 Brillionaire Ventures. CivIQ™ is a trademark of Brillionaire Ventures.
          </p>
        </section>
      </div>
    </div>
  );
};

const Badge = ({ emoji, label, earned }: { emoji: string; label: string; earned: boolean }) => (
  <div
    className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-center ${
      earned ? "border-accent/50 bg-accent/10" : "border-border bg-muted/40 opacity-50"
    }`}
  >
    <span className="text-2xl">{emoji}</span>
    <span className="text-[10px] font-semibold leading-tight">{label}</span>
  </div>
);

const Row = ({ icon: Icon, label }: { icon: typeof Award; label: string }) => (
  <li className="flex items-center gap-3 px-3 py-3">
    <Icon className="h-4 w-4 text-muted-foreground" />
    <span className="flex-1">{label}</span>
    <ChevronRight className="h-4 w-4 text-muted-foreground" />
  </li>
);
