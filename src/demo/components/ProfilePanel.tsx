import {
  X, User as UserIcon, Vote, Bookmark, Users, Trophy, Bell,
  Settings, ShieldCheck, HelpCircle, FileText, LogOut, ChevronRight,
} from "lucide-react";
import { useDemo } from "../DemoContext";
import { useFeed } from "@/feed/FeedContext";

const GOLD = "#F0A500";

/** Right-side profile sheet. Tap outside to close. */
export const ProfilePanel = () => {
  const { profileOpen, setProfileOpen } = useDemo();
  const { me } = useFeed();
  if (!profileOpen) return null;

  const score = me.civicIndex;
  const tier = score >= 80 ? "CivIQ Elite" : score >= 60 ? "Engaged" : score >= 40 ? "Active" : "Newcomer";
  const nextTier = score >= 80 ? 100 : score >= 60 ? 80 : score >= 40 ? 60 : 40;
  const progress = Math.min(100, (score / nextTier) * 100);

  const nav = [
    { icon: UserIcon, label: "My Profile" },
    { icon: Vote, label: "My Votes" },
    { icon: Bookmark, label: "Tracked Bills", soon: true },
    { icon: Users, label: "Following" },
    { icon: Trophy, label: "Leaderboard", soon: true },
    { icon: Bell, label: "Notifications", soon: true },
  ];

  const settings = [
    { icon: Settings, label: "Account Settings" },
    { icon: Bell, label: "Notification Preferences" },
    { icon: ShieldCheck, label: "Privacy" },
    { icon: HelpCircle, label: "Help & Support" },
    { icon: FileText, label: "Terms", href: "/terms" },
    { icon: LogOut, label: "Sign Out", danger: true },
  ];

  return (
    <div
      className="absolute inset-0 z-[55]"
      style={{ background: "#00000080" }}
      onClick={() => setProfileOpen(false)}
    >
      <aside
        className="absolute right-0 top-0 flex h-full w-[82%] max-w-[360px] flex-col overflow-y-auto bg-[hsl(222_47%_8%)] text-background"
        style={{ borderLeft: `1px solid ${GOLD}` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <div className="flex items-center justify-end p-3">
          <button onClick={() => setProfileOpen(false)} aria-label="Close" className="rounded-full p-1.5 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Identity */}
        <div className="px-5 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent font-display text-xl font-bold text-accent-foreground">
              CC
            </div>
            <div>
              <p className="font-display text-lg font-bold">Cameron Cannon</p>
              <p className="text-xs opacity-70">@cameron · GA-5</p>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-baseline justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Civic Index</span>
              <span className="font-display text-xl font-bold" style={{ color: GOLD }}>{score}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px]">
              <span className="font-semibold" style={{ color: GOLD }}>{tier}</span>
              <span className="opacity-60">Next: {nextTier}</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full" style={{ width: `${progress}%`, background: GOLD }} />
            </div>
          </div>
        </div>

        {/* Navigation */}
        <Section title="Navigation">
          {nav.map((n) => (
            <Row key={n.label} icon={n.icon} label={n.label} soon={n.soon} />
          ))}
        </Section>

        {/* Settings */}
        <Section title="Settings">
          {settings.map((s) => (
            <Row key={s.label} icon={s.icon} label={s.label} href={s.href} danger={s.danger} />
          ))}
        </Section>

        <p className="mt-auto px-5 py-4 text-center text-[10px] opacity-50">
          © 2026 Brillionaire Ventures · CivIQ™
        </p>
      </aside>
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="border-t border-white/10 px-3 py-3">
    <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-widest opacity-60">{title}</p>
    <ul className="space-y-0.5">{children}</ul>
  </section>
);

const Row = ({
  icon: Icon, label, soon, href, danger,
}: { icon: typeof X; label: string; soon?: boolean; href?: string; danger?: boolean }) => {
  const Inner = (
    <div className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-white/5 ${danger ? "text-red-400" : ""}`}>
      <Icon className="h-4 w-4 opacity-70" />
      <span className="flex-1">{label}</span>
      {soon && <span className="text-[10px] font-semibold uppercase opacity-50">Soon</span>}
      {!soon && <ChevronRight className="h-4 w-4 opacity-40" />}
    </div>
  );
  return href ? (
    <li><a href={href} target="_blank" rel="noreferrer">{Inner}</a></li>
  ) : (
    <li>{Inner}</li>
  );
};
