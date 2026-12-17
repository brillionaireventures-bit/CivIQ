import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Phone, Globe, ExternalLink, Info } from "lucide-react";
import {
  fetchMemberDetail,
  fetchSponsoredLegislation,
  fetchBillSummary,
  fetchDistrictDemographics,
  fetchCandidateFinance,
  searchFecCandidate,
  partyCode,
  deriveChamber,
  latestTermEndYear,
  PARTY_HEX,
  type CongressMemberDetail,
  type SponsoredLegislationItem,
  type DistrictDemographics,
  type CandidateFinance,
  type VoteRecord,
} from "@/data/apiConfig";
import { stateGeo, stateCode, mapboxStaticUrl } from "@/data/stateGeo";
import { FallbackBanner } from "@/components/FallbackBanner";
import { RepBio } from "@/components/repiq/RepBio";
import { fetchPartyAlignment, fetchRecentVotesForMember, type PartyAlignment } from "@/services/rollCallService";
import { getMemberCommittees } from "@/services/legislatorProfileService";

const partyLabel = { D: "Democrat", R: "Republican", I: "Independent" } as const;

const SAMPLE_FUNDERS = [
  "ActBlue / WinRed (aggregate)",
  "Industry PAC contributions",
  "In-state small-dollar donors",
];

type ResultStatus = "Became Law" | "Passed" | "Failed" | "In Progress";

function classifyAction(text?: string): ResultStatus {
  const t = (text ?? "").toLowerCase();
  if (t.includes("became public law") || t.includes("became law") || t.includes("signed by president"))
    return "Became Law";
  if (t.includes("passed") || t.includes("agreed to")) return "Passed";
  if (t.includes("failed") || t.includes("rejected") || t.includes("not agreed"))
    return "Failed";
  return "In Progress";
}

const statusStyle: Record<ResultStatus, string> = {
  "Became Law": "bg-success/15 text-success border-success/30",
  Passed: "bg-success/15 text-success border-success/30",
  Failed: "bg-destructive/15 text-destructive border-destructive/30",
  "In Progress": "bg-muted text-muted-foreground border-border",
};

export default function PoliticianDetail() {
  const { bioguideId = "" } = useParams();
  const [member, setMember] = useState<CongressMemberDetail | null>(null);
  const [legislation, setLegislation] = useState<SponsoredLegislationItem[]>([]);
  const [summaries, setSummaries] = useState<Record<string, string | null>>({});
  const [demographics, setDemographics] = useState<DistrictDemographics | null>(null);
  const [demographicsFallback, setDemographicsFallback] = useState(false);
  const [finance, setFinance] = useState<CandidateFinance | null>(null);
  const [financeFallback, setFinanceFallback] = useState(false);
  const [votes, setVotes] = useState<VoteRecord[] | null>(null);
  const [rosterCommittees, setRosterCommittees] = useState<string[]>([]);
  const [alignment, setAlignment] = useState<PartyAlignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([fetchMemberDetail(bioguideId), fetchSponsoredLegislation(bioguideId, 25)])
      .then(([m, leg]) => {
        if (cancelled) return;
        if (!m) setError("Member not found.");
        setMember(m);
        setLegislation(leg);
      })
      .catch((e) => !cancelled && setError(String(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [bioguideId]);

  // Committee assignments (Congress.gov no longer serves these)
  useEffect(() => {
    let cancelled = false;
    setRosterCommittees([]);
    getMemberCommittees(bioguideId).then((list) => {
      if (!cancelled) setRosterCommittees(list.filter((c) => !c.subcommittee).map((c) => c.name));
    });
    return () => {
      cancelled = true;
    };
  }, [bioguideId]);

  // Fetch bill summaries for each sponsored bill (parallel)
  useEffect(() => {
    let cancelled = false;
    if (legislation.length === 0) return;
    Promise.all(
      legislation.map(async (b) => {
        if (!b.congress || !b.type || !b.number) return [keyForBill(b), null] as const;
        const text = await fetchBillSummary(b.congress, b.type, b.number);
        return [keyForBill(b), text] as const;
      }),
    ).then((entries) => {
      if (cancelled) return;
      setSummaries(Object.fromEntries(entries));
    });
    return () => {
      cancelled = true;
    };
  }, [legislation]);

  // Fetch district demographics + campaign finance once member is loaded
  useEffect(() => {
    if (!member) return;
    let cancelled = false;
    const code = stateCode(member.state);
    const geo = code ? stateGeo(code) : undefined;
    const ch = deriveChamber(member);
    if (geo) {
      const dist = ch === "House" && member.district ? String(member.district).padStart(2, "0") : undefined;
      fetchDistrictDemographics(geo.fips, dist).then((d) => {
        if (cancelled) return;
        if (d) setDemographics(d);
        else setDemographicsFallback(true);
      });
    } else {
      setDemographicsFallback(true);
    }
    // FEC: search by name+state+office, then totals
    (async () => {
      const office: "H" | "S" = ch === "Senate" ? "S" : "H";
      const candidateId = await searchFecCandidate(
        member.directOrderName ?? member.name,
        code,
        office,
      );
      if (!candidateId) {
        if (!cancelled) setFinanceFallback(true);
        return;
      }
      const f = await fetchCandidateFinance(candidateId);
      if (cancelled) return;
      if (f && (f.totalRaised || f.totalSpent)) setFinance(f);
      else setFinanceFallback(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [member]);

  // Fetch recent votes once member is loaded
  useEffect(() => {
    if (!member) return;
    let cancelled = false;
    const ch = deriveChamber(member);
    const name = member.directOrderName ?? member.name;
    fetchRecentVotesForMember(bioguideId, ch, name, member.state, 10).then((v) => {
      if (!cancelled) setVotes(v);
    });
    fetchPartyAlignment(bioguideId, ch, name, member.state).then((a) => {
      if (!cancelled) setAlignment(a);
    });
    return () => {
      cancelled = true;
    };
  }, [member, bioguideId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
      </div>
    );
  }
  if (error || !member) {
    return (
      <div className="mx-auto max-w-md p-6 text-center">
        <p className="text-sm text-destructive">{error ?? "Unable to load."}</p>
        <Link to="/politicians" className="mt-3 inline-block text-sm underline">
          Back to list
        </Link>
      </div>
    );
  }

  const p = partyCode(member.partyName);
  const color = PARTY_HEX[p];
  const chamber = deriveChamber(member);
  const title = chamber === "Senate" ? "Senator" : "Representative";
  const termEnd = latestTermEndYear(member);
  const photo = member.depiction?.imageUrl;
  const phone = member.addressInformation?.phoneNumber;
  const website = member.officialWebsiteUrl;
  const bio =
    `${member.directOrderName ?? member.name} is a ${partyLabel[p]} ${title} representing ${member.state}` +
    (chamber === "House" && member.district ? `'s ${ordinal(member.district)} district` : "") +
    `, currently serving in the U.S. ${chamber}.`;

  // committees not always present on /member endpoint
  const committees: string[] =
    // @ts-expect-error - field varies in API
    (member.committees?.item ?? []).map((c: any) => c?.name ?? c?.committee?.name).filter(Boolean);
  if (committees.length === 0) committees.push(...rosterCommittees);

  const geo = stateGeo(member.state);
  const zoom = chamber === "Senate" ? 7 : 10;
  const mapUrl = geo ? mapboxStaticUrl(geo.lng, geo.lat, zoom) : undefined;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60 bg-card/40 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
          <Link
            to="/politicians"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> All members
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-5 py-6">
        {/* Header card */}
        <section
          className="overflow-hidden rounded-2xl border border-border/60 bg-card"
          style={{ borderLeft: `6px solid ${color}` }}
        >
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            {photo && (
              <img
                src={photo}
                alt={member.name}
                width={96}
                height={96}
                onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                className="h-24 w-24 rounded-full object-cover ring-2 ring-border"
              />
            )}
            <div className="flex-1">
              <h1 className="font-display text-2xl font-bold leading-tight">
                {member.directOrderName ?? member.name}
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {title} · {member.state}
                {member.district ? `-${member.district}` : ""}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-bold text-white"
                  style={{ backgroundColor: color }}
                >
                  {partyLabel[p]}
                </span>
                <span className="rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium">
                  {chamber}
                </span>
                {termEnd && (
                  <span className="text-[11px] text-muted-foreground">
                    Term ends {termEnd}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* District map */}
        {mapUrl && (
          <section className="overflow-hidden rounded-2xl border border-border/60 bg-card">
            <img
              src={mapUrl}
              alt={`Map of ${member.state}${chamber === "House" && member.district ? ` district ${member.district}` : ""}`}
              className="h-44 w-full object-cover"
              onError={(e) => ((e.target as HTMLImageElement).parentElement!.style.display = "none")}
            />
          </section>
        )}

        {/* Bio */}
        <section>
          <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            About
          </h2>
          <RepBio bioguideId={bioguideId} fallback={bio} />
        </section>

        {/* About this district (Census ACS5 2023) */}
        <section className="rounded-xl border border-border/60 bg-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              About this district
            </h2>
            {demographicsFallback && <FallbackBanner />}
          </div>
          {demographics ? (
            <dl className="grid grid-cols-3 gap-3 text-center">
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Median income</dt>
                <dd className="mt-1 font-display text-lg font-bold">
                  {fmtUSD(demographics.medianHouseholdIncome)}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Below poverty</dt>
                <dd className="mt-1 font-display text-lg font-bold">
                  {demographics.populationBelowPoverty?.toLocaleString() ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Population</dt>
                <dd className="mt-1 font-display text-lg font-bold">
                  {demographics.totalPopulation?.toLocaleString() ?? "—"}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Loading district data…</p>
          )}
          <p className="mt-3 text-[10px] uppercase tracking-wider text-muted-foreground">
            Source: U.S. Census Bureau ACS 2023
          </p>
        </section>

        {/* Party alignment, from recent roll calls */}
        {alignment && (
          <section className="rounded-xl border border-border/60 bg-card p-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Votes with own party
              </h2>
              <span className="font-display text-lg font-bold">
                {Math.round((alignment.withParty / alignment.counted) * 100)}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full"
                style={{ width: `${(alignment.withParty / alignment.counted) * 100}%`, backgroundColor: color }}
              />
            </div>
            <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Info className="h-3 w-3" /> From the {alignment.total} most recent roll-call votes
              {alignment.splitVotes
                ? `; sided with the other party on ${alignment.crossedOver} of ${alignment.splitVotes} party-line splits`
                : ""}
              .
            </p>
          </section>
        )}

        {/* Committees */}
        <section>
          <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Committee assignments
          </h2>
          {committees.length > 0 ? (
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {committees.map((c) => (
                <li
                  key={c}
                  className="rounded-lg border border-border/60 bg-card px-3 py-2 text-sm"
                >
                  {c}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Not available from the public Congress.gov member endpoint.
            </p>
          )}
        </section>

        {/* Campaign Finance */}
        <section className="rounded-xl border border-border/60 bg-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Campaign Finance
            </h2>
            {financeFallback && <FallbackBanner message="Sample data — no FEC match" />}
          </div>
          {finance ? (
            <dl className="grid grid-cols-3 gap-3 text-center">
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Total raised</dt>
                <dd className="mt-1 font-display text-lg font-bold">{fmtUSD(finance.totalRaised)}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Total spent</dt>
                <dd className="mt-1 font-display text-lg font-bold">{fmtUSD(finance.totalSpent)}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Top category</dt>
                <dd className="mt-1 text-sm font-semibold leading-tight">
                  {finance.topCategory ?? "—"}
                </dd>
              </div>
            </dl>
          ) : financeFallback ? (
            <ul className="space-y-1.5">
              {SAMPLE_FUNDERS.map((f) => (
                <li key={f} className="rounded-lg bg-muted/40 px-3 py-2 text-sm">{f}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Loading FEC data…</p>
          )}
          <p className="mt-3 text-[10px] uppercase tracking-wider text-muted-foreground">
            Source: Federal Election Commission
          </p>
        </section>

        {/* Recent floor votes */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Recent votes
            </h2>
            {votes && votes.length > 0 && (
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Source: {votes[0].source === "congress.gov" ? "Congress.gov" : "LegisCan (fallback)"}
              </span>
            )}
          </div>
          {votes === null ? (
            <p className="text-sm text-muted-foreground">Loading recent votes…</p>
          ) : votes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent floor votes recorded.</p>
          ) : (
            <ul className="space-y-2">
              {votes.map((v, i) => {
                const pos = (v.memberPosition ?? "").toLowerCase();
                const posStyle = pos.startsWith("yea") || pos.startsWith("aye")
                  ? "bg-success/15 text-success border-success/30"
                  : pos.startsWith("nay") || pos.startsWith("no")
                    ? "bg-destructive/15 text-destructive border-destructive/30"
                    : "bg-muted text-muted-foreground border-border";
                const result = (v.result ?? "").toLowerCase();
                const resultStatus: ResultStatus = result.includes("pass") || result.includes("agreed")
                  ? "Passed"
                  : result.includes("fail") || result.includes("reject")
                    ? "Failed"
                    : "In Progress";
                return (
                  <li key={`${v.billNumber}-${i}`} className="rounded-xl border border-border/60 bg-card p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {v.billNumber}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold leading-snug">
                          {v.question}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${posStyle}`}>
                        {v.memberPosition}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusStyle[resultStatus]}`}>
                        {v.result}
                      </span>
                      {v.voteDate && <span>{v.voteDate}</span>}
                      {v.billUrl && (
                        <a href={v.billUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline hover:text-foreground">
                          View bill <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Recent legislation / votes */}
        <section>
          <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Recent sponsored legislation
          </h2>
          {legislation.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent sponsored bills.</p>
          ) : (
            <ul className="space-y-2">
              {legislation.map((b, i) => {
                const status = classifyAction(b.latestAction?.text);
                const billId = `${b.type ?? ""}${b.number ?? ""}-${i}`;
                return (
                  <li
                    key={billId}
                    className="rounded-xl border border-border/60 bg-card p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {(b.type ?? "").toUpperCase()} {b.number}
                          {b.policyArea?.name ? ` · ${b.policyArea.name}` : ""}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold leading-snug">
                          {b.title ?? "Untitled bill"}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-success/30 bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success">
                        Sponsored
                      </span>
                    </div>
                    {summaries[keyForBill(b)] && (
                      <p className="mt-2 line-clamp-3 text-[12px] leading-snug text-muted-foreground">
                        {summaries[keyForBill(b)]}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusStyle[status]}`}
                      >
                        {status}
                      </span>
                      {b.introducedDate && <span>Introduced {b.introducedDate}</span>}
                      {b.latestAction?.actionDate && (
                        <span>· Latest action {b.latestAction.actionDate}</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Info className="h-3 w-3" /> Showing bills this member sponsored. Full roll-call yea/nay history coming soon.
          </p>
        </section>

        {/* Contact */}
        <section className="rounded-xl border border-border/60 bg-card p-4">
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Contact
          </h2>
          <div className="flex flex-wrap gap-2">
            {phone && (
              <a
                href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
                className="inline-flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
              >
                <Phone className="h-4 w-4" /> {phone}
              </a>
            )}
            {website && (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
              >
                <Globe className="h-4 w-4" /> Official website
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            )}
            {!phone && !website && (
              <p className="text-sm text-muted-foreground">No contact info on file.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function ordinal(n: number | string): string {
  const v = typeof n === "string" ? parseInt(n, 10) : n;
  if (!Number.isFinite(v)) return String(n);
  const s = ["th", "st", "nd", "rd"];
  const m = v % 100;
  return v + (s[(m - 20) % 10] || s[m] || s[0]);
}

function keyForBill(b: SponsoredLegislationItem): string {
  return `${b.congress ?? ""}-${b.type ?? ""}-${b.number ?? ""}`;
}

function fmtUSD(n?: number): string {
  if (!n || !Number.isFinite(n)) return "—";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`;
  return `$${n.toLocaleString()}`;
}
