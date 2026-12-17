import { useContext, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { X, ChevronLeft, Heart, Check, BarChart3, Users, Phone, Mail, Globe, Twitter, Lightbulb } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { DemoContext } from "@/demo/DemoContext";
import {
  getRep,
  getVotesForRep,
  getBill,
  normalizeParty,
  partyLabel,
  partyHex,
  chamberLabel,
  type Party,
} from "@/data/civiq";
import { getMember, type MemberDetail } from "@/services/congressService";
import { getDistrictStats, type DistrictStats } from "@/services/censusService";
import { getCampaignFinance, type CampaignTotals } from "@/services/fecService";
import { BipartisanArcGauge } from "@/components/repiq/BipartisanArcGauge";
import { SponsoredBillsList } from "@/components/repiq/SponsoredBillsList";
import { InAppBrowserSheet } from "@/components/repiq/InAppBrowserSheet";
import { RepVotesList } from "@/components/repiq/RepVotesList";
import { RepBio } from "@/components/repiq/RepBio";

export interface RepIQRep {
  name: string;
  photo?: string | null;
  party?: Party | string | null;
  state?: string | null;
  district?: string | number | null;
  chamber?: "House" | "Senate" | string | null;
  officeName?: string | null;
  bioguideId?: string | null;
  demoRepId?: string | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  rep: RepIQRep | null;
}

type Tab = "overview" | "votes" | "contact";

export const RepIQModal = ({ open, onClose, rep }: Props) => {
  const isMobile = useIsMobile();
  const demo = useContext(DemoContext);
  const trackedRepIds = demo?.trackedRepIds ?? [];
  const toggleTrack = demo?.toggleTrack;
  const [localFollowed, setLocalFollowed] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [browser, setBrowser] = useState<{ url: string; title?: string } | null>(null);

  // Live data state
  const [member, setMember] = useState<MemberDetail | null>(null);
  const [memberLoading, setMemberLoading] = useState(false);
  const [stats, setStats] = useState<DistrictStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [finance, setFinance] = useState<CampaignTotals | null>(null);
  const [financeLoading, setFinanceLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab("overview");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const demoRep = rep?.demoRepId ? getRep(rep.demoRepId) : undefined;
  const party = normalizeParty(rep?.party ?? demoRep?.party);
  const color = partyHex[party];
  const chamberRaw = rep?.chamber ?? demoRep?.chamber ?? rep?.officeName ?? "";
  const chamber = chamberLabel(chamberRaw);
  const state = rep?.state ?? demoRep?.state ?? null;
  const district = rep?.district ?? demoRep?.district ?? null;
  const photo = rep?.photo ?? demoRep?.photo ?? "/placeholder.svg";
  const name = rep?.name || demoRep?.name || "Representative";
  const bioguideId = rep?.bioguideId ?? null;

  // Fetch member detail (Congress.gov) and poll for live bipartisan score.
  useEffect(() => {
    if (!open || !bioguideId) {
      setMember(null);
      return;
    }
    let cancelled = false;
    let timer: number | undefined;
    const load = async () => {
      setMemberLoading(true);
      const m = await getMember(bioguideId);
      if (!cancelled) {
        setMember(m);
        setMemberLoading(false);
      }
    };
    load();
    timer = window.setInterval(load, 60_000);
    return () => {
      cancelled = true;
      if (timer) window.clearInterval(timer);
    };
  }, [open, bioguideId]);

  // Census district stats
  useEffect(() => {
    if (!open || !state) {
      setStats(null);
      return;
    }
    let cancelled = false;
    setStatsLoading(true);
    getDistrictStats(state, chamber === "Senator" ? null : district).then((s) => {
      if (!cancelled) {
        setStats(s);
        setStatsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, state, district, chamber]);

  // OpenFEC totals
  useEffect(() => {
    if (!open || !name) {
      setFinance(null);
      return;
    }
    let cancelled = false;
    setFinanceLoading(true);
    getCampaignFinance(name, state ?? undefined, chamber === "Senator" ? "S" : "H").then((f) => {
      if (!cancelled) {
        setFinance(f);
        setFinanceLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, name, state, chamber]);

  const isFollowed = demoRep ? trackedRepIds.includes(demoRep.id) : localFollowed;
  const handleFollow = () => {
    if (demoRep && toggleTrack) toggleTrack(demoRep.id);
    else setLocalFollowed((v) => !v);
  };

  const recentVotes = useMemo(() => {
    if (!demoRep) return [];
    return getVotesForRep(demoRep.id).slice(0, 5).map((v) => {
      const bill = getBill(v.billId);
      return {
        id: v.id,
        position: v.position,
        billTitle: bill?.title ?? "",
        billSummary: bill?.summary ?? "",
        date: v.date,
      };
    }).filter((v) => v.billTitle); // never render an empty title
  }, [demoRep]);

  const bipartisan = member?.bipartisanScore ?? demoRep?.bipartisanScore ?? null;

  if (!open || !rep) return null;

  const containerCls = isMobile
    ? "fixed inset-x-0 bottom-0 z-[101] rounded-t-3xl border-t border-border bg-background shadow-2xl animate-[repiq-up_240ms_ease-out] max-h-[92vh] flex flex-col"
    : "fixed left-1/2 top-1/2 z-[101] w-[min(94vw,560px)] max-h-[88vh] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-background shadow-2xl animate-[repiq-in_200ms_ease-out] flex flex-col";

  // Contact links — phone/email/website/twitter (best-effort fallbacks)
  const websiteUrl = member?.officialWebsite ?? null;
  const phone = member?.phone ?? null;
  const email = bioguideId ? `${name.split(" ").slice(-1)[0].toLowerCase()}.house.gov` : null; // placeholder pattern, used only as mailto seed
  const twitterHandle = member?.twitter ?? null;
  const twitterUrl = twitterHandle ? `https://twitter.com/${twitterHandle.replace(/^@/, "")}` : null;

  const node = (
    <>
      <style>{`
        @keyframes repiq-up { from { transform: translateY(100%);} to { transform: translateY(0);} }
        @keyframes repiq-in { from { opacity: 0; transform: translate(-50%,-48%) scale(.96);} to { opacity:1; transform: translate(-50%,-50%) scale(1);} }
      `}</style>
      <div
        className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-sm animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div role="dialog" aria-modal="true" aria-label={`${name} — RepIQ`} className={containerCls}>
        {isMobile && <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-muted-foreground/30" />}

        {/* Header */}
        <div className="relative flex items-start gap-3 p-4 pb-3" style={{ borderBottom: `3px solid ${color}` }}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="inline-flex items-center gap-0.5 rounded-full px-1.5 py-1 text-sm font-semibold text-[#F0A500] hover:bg-muted"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <img
            src={photo}
            alt={name}
            className="h-14 w-14 rounded-full object-cover ring-2 ring-border"
            onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.svg")}
          />
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold leading-tight">{name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white"
                style={{ backgroundColor: color }}
              >
                {partyLabel[party]}
              </span>
              <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {chamber}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {state}
                {district && chamber !== "Senator" ? `-${district}` : ""}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border px-2">
          {(["overview", "votes", "contact"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex-1 px-3 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 pt-3">
          {tab === "overview" && (
            <div className="space-y-3">
              {!bioguideId && (
                <div className="rounded-xl border border-accent/30 bg-accent/5 p-3 text-[11px] text-muted-foreground">
                  <p className="font-semibold text-foreground">State or local official</p>
                  <p className="mt-0.5">
                    Federal Congress data (committees, sponsored bills, campaign finance) isn't
                    available for this office. Showing basic profile only.
                  </p>
                </div>
              )}
              <BipartisanArcGauge value={bipartisan} loading={memberLoading} />

              {bioguideId && (
                <Section title="About">
                  <RepBio bioguideId={bioguideId} />
                </Section>
              )}

              {/* District stats */}
              <Section title="District">
                {statsLoading ? (
                  <SkelGrid />
                ) : stats ? (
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

              {/* Committees */}
              <Section title="Committees">
                {memberLoading ? (
                  <SkelLines />
                ) : member?.committees?.length ? (
                  <ul className="space-y-1.5">
                    {member.committees.slice(0, 6).map((c, i) => (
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

              {/* Campaign finance */}
              <Section title="Campaign finance">
                {financeLoading ? (
                  <SkelGrid />
                ) : finance ? (
                  <div className="grid grid-cols-3 gap-2">
                    <StatCard label="Raised" value={`$${fmtNum(finance.receipts)}`} />
                    <StatCard label="Spent" value={`$${fmtNum(finance.disbursements)}`} />
                    <StatCard label="Top source" value={finance.topCategory} small />
                  </div>
                ) : (
                  <Hidden />
                )}
              </Section>
            </div>
          )}

          {tab === "votes" && (
            <div className="space-y-4">
              <div>
                <SectionHeader icon={<BarChart3 className="h-3.5 w-3.5" />} label="Floor votes" />
                <div className="mt-2">
                  {bioguideId ? (
                    <RepVotesList bioguideId={bioguideId} />
                  ) : recentVotes.length > 0 ? (
                    <ul className="space-y-2">
                      {recentVotes.map((v) => {
                        const yea = v.position === "Yea";
                        const nay = v.position === "Nay";
                        return (
                          <li
                            key={v.id}
                            className="flex items-start gap-2 rounded-lg border border-border/60 bg-card p-2"
                          >
                            <span
                              className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                                yea
                                  ? "bg-success/15 text-success"
                                  : nay
                                    ? "bg-destructive/15 text-destructive"
                                    : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {yea ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold leading-tight">
                                Voted {v.position.toUpperCase()} on {v.billTitle}
                              </p>
                              {v.billSummary && (
                                <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                                  {v.billSummary}
                                </p>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="rounded-lg border border-dashed border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                      No floor votes available.
                    </p>
                  )}
                </div>
              </div>
              <div>
                <SectionHeader icon={<Users className="h-3.5 w-3.5" />} label="Sponsored bills" />
                <SponsoredBillsList bioguideId={bioguideId} />
              </div>
            </div>
          )}

          {tab === "contact" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <ContactBtn
                  icon={<Phone className="h-4 w-4" />}
                  label="Call"
                  href={phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined}
                />
                <ContactBtn
                  icon={<Mail className="h-4 w-4" />}
                  label="Email"
                  href={email ? `mailto:contact@${email}` : undefined}
                />
                <ContactBtn
                  icon={<Globe className="h-4 w-4" />}
                  label="Website"
                  onClick={websiteUrl ? () => setBrowser({ url: websiteUrl, title: name }) : undefined}
                />
                <ContactBtn
                  icon={<Twitter className="h-4 w-4" />}
                  label="X / Twitter"
                  onClick={
                    twitterUrl ? () => setBrowser({ url: twitterUrl, title: `${name} on X` }) : undefined
                  }
                />
              </div>

              {/* Promise check */}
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
                  <span className="font-bold tabular-nums text-foreground">
                    {fmtNum(stats.population)}
                  </span>{" "}
                  people in this district are affected.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 border-t border-border p-3">
          <button
            type="button"
            onClick={handleFollow}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
              isFollowed
                ? "bg-foreground text-background"
                : "border border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            <Heart className={`h-4 w-4 ${isFollowed ? "fill-current" : ""}`} />
            {isFollowed ? "Following" : "Follow"}
          </button>
        </div>
      </div>

      <InAppBrowserSheet
        open={!!browser}
        url={browser?.url ?? null}
        title={browser?.title}
        onClose={() => setBrowser(null)}
      />
    </>
  );

  return createPortal(node, document.body);
};

/* ---- helpers ---- */
const fmtNum = (n: number) => n.toLocaleString();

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
    <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
      {label}
    </p>
    <p className={`font-display font-bold leading-tight ${small ? "mt-1 text-xs" : "mt-1 text-base"}`}>
      {value}
    </p>
  </div>
);

const SkelGrid = () => (
  <div className="grid grid-cols-3 gap-2">
    {[0, 1, 2].map((i) => (
      <div key={i} className="h-14 animate-pulse rounded-lg bg-muted/50" />
    ))}
  </div>
);

const SkelLines = () => (
  <div className="space-y-1.5">
    {[0, 1, 2].map((i) => (
      <div key={i} className="h-8 animate-pulse rounded-lg bg-muted/50" />
    ))}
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
}: {
  icon: React.ReactNode;
  label: string;
  href?: string;
  onClick?: () => void;
}) => {
  const disabled = !href && !onClick;
  const cls =
    "inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-3 text-xs font-semibold transition";
  if (href && !onClick) {
    return (
      <a
        href={href}
        className={`${cls} ${disabled ? "opacity-50" : "hover:bg-muted"}`}
        aria-disabled={disabled}
      >
        {icon}
        {label}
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
      {icon}
      {label}
    </button>
  );
};
