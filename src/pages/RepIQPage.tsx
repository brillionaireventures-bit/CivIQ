import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Heart, Loader2, Phone, Mail, Globe, BarChart3, Users, FileText, Lightbulb } from "lucide-react";
import { getMember, type MemberDetail } from "@/services/congressService";
import { getDistrictStats, type DistrictStats } from "@/services/censusService";
import { getCampaignFinance, type CampaignTotals } from "@/services/fecService";
import { normalizeParty, partyHex, partyLabel } from "@/data/civiq";
import { BipartisanArcGauge } from "@/components/repiq/BipartisanArcGauge";
import { SponsoredBillsList } from "@/components/repiq/SponsoredBillsList";
import { RepVotesList } from "@/components/repiq/RepVotesList";
import { RepBio } from "@/components/repiq/RepBio";
import { InAppBrowserSheet } from "@/components/repiq/InAppBrowserSheet";

type Tab = "overview" | "votes" | "contact";

const fmtNum = (n: number) => n.toLocaleString();

const RepIQPage = () => {
  const { bioguideId } = useParams<{ bioguideId: string }>();
  const navigate = useNavigate();
  const [member, setMember] = useState<MemberDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DistrictStats | null>(null);
  const [finance, setFinance] = useState<CampaignTotals | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [followed, setFollowed] = useState(false);
  const [browser, setBrowser] = useState<{ url: string; title?: string } | null>(null);

  // Load member detail (and re-poll for fresh bipartisan score).
  useEffect(() => {
    if (!bioguideId) return;
    let cancelled = false;
    setLoading(true);
    const load = async () => {
      const m = await getMember(bioguideId);
      if (!cancelled) {
        setMember(m);
        setLoading(false);
      }
    };
    load();
    const t = window.setInterval(load, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(t);
    };
  }, [bioguideId]);

  // District stats + campaign finance once we know state/chamber.
  useEffect(() => {
    if (!member?.state) return;
    let cancelled = false;
    getDistrictStats(member.state, member.chamber === "Senate" ? null : member.district).then((s) => {
      if (!cancelled) setStats(s);
    });
    getCampaignFinance(member.name, member.state, member.chamber === "Senate" ? "S" : "H").then((f) => {
      if (!cancelled) setFinance(f);
    });
    return () => {
      cancelled = true;
    };
  }, [member?.state, member?.district, member?.chamber, member?.name]);

  // SEO
  useEffect(() => {
    if (!member) return;
    const title = `${member.name} — RepIQ | CivIQ`;
    document.title = title;
    const desc = `${member.name} (${member.party || "—"}, ${member.state}${member.district ? `-${member.district}` : ""}) — voting record, committees, campaign finance, and district profile.`;
    let m = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!m) {
      m = document.createElement("meta");
      m.name = "description";
      document.head.appendChild(m);
    }
    m.content = desc.slice(0, 158);
  }, [member]);

  const party = useMemo(() => normalizeParty(member?.party), [member?.party]);
  const color = partyHex[party];

  if (loading || !member) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!bioguideId) return null;

  const websiteUrl = member.officialWebsite;
  const phone = member.phone;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero header */}
      <header
        className="relative border-b-4"
        style={{ borderColor: color, background: `linear-gradient(180deg, ${color}14 0%, transparent 100%)` }}
      >
        <div className="mx-auto flex max-w-3xl items-start gap-4 p-4 pt-6">
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/politicians"))}
            aria-label="Back"
            className="mt-1 inline-flex items-center gap-0.5 rounded-full p-1.5 text-foreground hover:bg-muted"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <img
            src={member.photo ?? "/placeholder.svg"}
            alt={member.name}
            className="h-24 w-24 rounded-2xl object-cover ring-2 ring-border md:h-32 md:w-32"
            onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.svg")}
          />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-bold leading-tight md:text-3xl">{member.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase text-white"
                style={{ backgroundColor: color }}
              >
                {partyLabel[party]}
              </span>
              <span className="rounded-full border border-border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {member.chamber || "Member"}
              </span>
              <span className="text-xs text-muted-foreground">
                {member.state}
                {member.district && member.chamber !== "Senate" ? `-${member.district}` : ""}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFollowed((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  followed
                    ? "bg-foreground text-background"
                    : "border border-border bg-card hover:bg-muted"
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${followed ? "fill-current" : ""}`} />
                {followed ? "Following" : "Follow"}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (navigator.share) navigator.share({ title: member.name, url: window.location.href }).catch(() => {});
                  else navigator.clipboard?.writeText(window.location.href);
                }}
                className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold hover:bg-muted"
              >
                Share
              </button>
              <Link
                to={`/quiz?topic=${encodeURIComponent(member.name)}`}
                className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold hover:bg-muted"
              >
                Take Quiz
              </Link>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mx-auto flex max-w-3xl border-b border-border px-2">
          {(["overview", "votes", "contact"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex-1 px-3 py-3 text-xs font-bold uppercase tracking-wider transition ${
                tab === t
                  ? "border-b-2 text-foreground"
                  : "border-b-2 border-transparent text-muted-foreground hover:text-foreground"
              }`}
              style={tab === t ? { borderColor: color } : undefined}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {/* Body */}
      <main className="mx-auto max-w-3xl space-y-4 p-4">
        {tab === "overview" && (
          <>
            <BipartisanArcGauge value={member.bipartisanScore} loading={false} />

            <Section title="About">
              <RepBio bioguideId={member.bioguideId} />
            </Section>

            <Section title="District">
              {stats ? (
                <div className="grid grid-cols-3 gap-2">
                  <StatCard label="Population" value={fmtNum(stats.population)} />
                  <StatCard
                    label="Median income"
                    value={stats.medianIncome ? `$${fmtNum(stats.medianIncome)}` : "—"}
                  />
                  <StatCard
                    label="Below poverty"
                    value={stats.povertyCount ? fmtNum(stats.povertyCount) : "—"}
                  />
                </div>
              ) : (
                <Hidden />
              )}
            </Section>

            <Section title="Committees">
              {member.committees.length > 0 ? (
                <ul className="space-y-1.5">
                  {member.committees.slice(0, 8).map((c, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-card px-2.5 py-1.5"
                    >
                      <span className="text-xs font-semibold leading-tight">{c.name}</span>
                      <span className="rounded-full border border-border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                        {c.role}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Hidden />
              )}
            </Section>

            <Section title="Campaign finance">
              {finance ? (
                <div className="grid grid-cols-3 gap-2">
                  <StatCard label="Raised" value={`$${fmtNum(finance.receipts)}`} />
                  <StatCard label="Spent" value={`$${fmtNum(finance.disbursements)}`} />
                  <StatCard label="Top source" value={finance.topCategory} small />
                </div>
              ) : (
                <Hidden />
              )}
            </Section>
          </>
        )}

        {tab === "votes" && (
          <>
            <div>
              <SectionHeader icon={<BarChart3 className="h-3.5 w-3.5" />} label="Floor votes" />
              <div className="mt-2">
                <RepVotesList bioguideId={bioguideId} />
              </div>
            </div>
            <div>
              <SectionHeader icon={<Users className="h-3.5 w-3.5" />} label="Sponsored bills" />
              <SponsoredBillsList bioguideId={bioguideId} />
            </div>
          </>
        )}

        {tab === "contact" && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <ContactBtn
                icon={<Phone className="h-4 w-4" />}
                label="Call"
                href={phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined}
                sub={phone ?? undefined}
              />
              <ContactBtn
                icon={<Mail className="h-4 w-4" />}
                label="Email"
                href={websiteUrl ? `${websiteUrl.replace(/\/$/, "")}/contact` : undefined}
                sub="Office form"
              />
              <ContactBtn
                icon={<Globe className="h-4 w-4" />}
                label="Website"
                onClick={websiteUrl ? () => setBrowser({ url: websiteUrl, title: member.name }) : undefined}
              />
              <ContactBtn
                icon={<FileText className="h-4 w-4" />}
                label="On Congress.gov"
                onClick={() =>
                  setBrowser({
                    url: `https://www.congress.gov/member/${member.name.toLowerCase().replace(/[^a-z]+/g, "-")}/${bioguideId}`,
                    title: member.name,
                  })
                }
              />
            </div>
            <Section title="Promise check">
              <div className="rounded-xl border border-accent/30 bg-accent/5 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  <Lightbulb className="h-3.5 w-3.5" /> Commitments vs. record
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Public commitments are cross-checked against this member's voting record. See the
                  Votes tab for the full record.
                </p>
              </div>
            </Section>
            {stats && (
              <p className="text-[11px] text-muted-foreground">
                <span className="font-bold tabular-nums text-foreground">{fmtNum(stats.population)}</span>{" "}
                people in this district are affected by their votes.
              </p>
            )}
          </div>
        )}
      </main>

      <InAppBrowserSheet
        open={!!browser}
        url={browser?.url ?? null}
        title={browser?.title}
        onClose={() => setBrowser(null)}
      />
    </div>
  );
};

/* helpers */
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
      {title}
    </p>
    {children}
  </section>
);
const SectionHeader = ({ icon, label }: { icon: React.ReactNode; label: string }) => (
  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
    {icon}
    {label}
  </div>
);
const StatCard = ({ label, value, small }: { label: string; value: string; small?: boolean }) => (
  <div className="rounded-lg border border-border/60 bg-card p-2">
    <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
    <p className={`font-display font-bold leading-tight ${small ? "mt-1 text-xs" : "mt-1 text-base"}`}>
      {value}
    </p>
  </div>
);
const Hidden = () => (
  <p className="rounded-lg border border-dashed border-border bg-muted/20 p-2 text-[11px] text-muted-foreground">
    Not available.
  </p>
);
const ContactBtn = ({
  icon,
  label,
  href,
  onClick,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  href?: string;
  onClick?: () => void;
  sub?: string;
}) => {
  const disabled = !href && !onClick;
  const cls =
    "flex flex-col items-center justify-center gap-1 rounded-xl border border-border bg-card px-3 py-3 text-xs font-semibold transition";
  const content = (
    <>
      {icon}
      <span>{label}</span>
      {sub && <span className="text-[10px] font-normal text-muted-foreground">{sub}</span>}
    </>
  );
  if (href && !onClick) {
    return (
      <a href={href} className={`${cls} ${disabled ? "opacity-50" : "hover:bg-muted"}`} aria-disabled={disabled}>
        {content}
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${cls} ${disabled ? "opacity-50" : "hover:bg-muted"}`}
    >
      {content}
    </button>
  );
};

export default RepIQPage;
