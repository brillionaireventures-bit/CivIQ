import { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { X, Check, Heart, ArrowRight, BarChart3 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { DemoContext } from "@/demo/DemoContext";
import {
  getRep,
  getVotesForRep,
  getBill,
  partyName as partyNameFull,
  type Party,
} from "@/data/civiq";

export interface RepIQRep {
  name: string;
  photo?: string | null;
  party?: Party | string | null;
  state?: string | null;
  district?: string | number | null;
  chamber?: "House" | "Senate" | string | null;
  officeName?: string | null;
  bioguideId?: string | null;
  /** Optional id matching the demo `representatives` dataset (e.g. "r1") */
  demoRepId?: string | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  rep: RepIQRep | null;
}

function normalizeParty(p?: string | null): Party {
  const s = (p ?? "").toLowerCase();
  if (s.startsWith("d")) return "D";
  if (s.startsWith("r")) return "R";
  return "I";
}

const partyHex: Record<Party, string> = {
  D: "#1D6FE8",
  R: "#E84040",
  I: "#F0A500",
};

export const RepIQModal = ({ open, onClose, rep }: Props) => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const demo = useContext(DemoContext);
  const trackedRepIds = demo?.trackedRepIds ?? [];
  const toggleTrack = demo?.toggleTrack;
  const [localFollowed, setLocalFollowed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open || !rep) return null;

  const demoRep = rep.demoRepId ? getRep(rep.demoRepId) : undefined;
  const party = normalizeParty(rep.party ?? demoRep?.party);
  const color = partyHex[party];
  const chamber = rep.chamber ?? demoRep?.chamber ?? null;
  const state = rep.state ?? demoRep?.state ?? null;
  const district = rep.district ?? demoRep?.district ?? null;
  const photo = rep.photo ?? demoRep?.photo ?? "/placeholder.svg";
  const name = rep.name || demoRep?.name || "Representative";

  const isFollowed = demoRep
    ? trackedRepIds.includes(demoRep.id)
    : localFollowed;

  const handleFollow = () => {
    if (demoRep && toggleTrack) toggleTrack(demoRep.id);
    else setLocalFollowed((v) => !v);
  };

  const handleViewProfile = () => {
    onClose();
    if (rep.bioguideId) navigate(`/politicians/${rep.bioguideId}`);
    else if (demoRep) {
      // Demo reps don't have a detail route; go to the politicians directory.
      navigate("/politicians");
    } else {
      navigate("/politicians");
    }
  };

  // Last 5 votes (demo only)
  const recentVotes = demoRep
    ? getVotesForRep(demoRep.id).slice(0, 5).map((v) => {
        const bill = getBill(v.billId);
        return {
          id: v.id,
          position: v.position,
          billTitle: bill?.title ?? "Unnamed bill",
          billSummary: bill?.summary ?? "",
          date: v.date,
        };
      })
    : [];

  // Civic Index = bipartisan score; Party-line % = 100 - bipartisan
  const bipartisan = demoRep?.bipartisanScore ?? null;
  const partyLine = bipartisan != null ? 100 - bipartisan : null;

  const containerCls = isMobile
    ? "fixed inset-x-0 bottom-0 z-[101] rounded-t-3xl border-t border-border bg-background shadow-2xl animate-[repiq-up_240ms_ease-out] max-h-[88vh] flex flex-col"
    : "fixed left-1/2 top-1/2 z-[101] w-[min(92vw,520px)] max-h-[85vh] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-background shadow-2xl animate-[repiq-in_200ms_ease-out] flex flex-col";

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
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${name} — RepIQ`}
        className={containerCls}
      >
        {isMobile && (
          <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-muted-foreground/30" />
        )}

        {/* Header */}
        <div
          className="relative flex items-start gap-3 p-4 pb-3"
          style={{ borderBottom: `3px solid ${color}` }}
        >
          <img
            src={photo}
            alt={name}
            className="h-16 w-16 rounded-full object-cover ring-2 ring-border"
            onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.svg")}
          />
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-bold leading-tight">{name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white"
                style={{ backgroundColor: color }}
              >
                {partyNameFull(party)}
              </span>
              {chamber && (
                <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {chamber}
                </span>
              )}
              <span className="text-[11px] text-muted-foreground">
                {state}
                {district ? `-${district}` : ""}
                {rep.officeName ? ` · ${rep.officeName}` : ""}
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 pt-3">
          {/* Index stats */}
          <div className="grid grid-cols-2 gap-2">
            <Stat
              label="Civic Index"
              value={bipartisan != null ? `${bipartisan}` : "—"}
              hint={bipartisan != null ? "Bipartisan score (0–100)" : "Available in full profile"}
            />
            <Stat
              label="Party-line votes"
              value={partyLine != null ? `${partyLine}%` : "—"}
              hint={partyLine != null ? "Votes with own party" : "Available in full profile"}
            />
          </div>

          {/* Recent votes */}
          <div className="mt-4">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              <BarChart3 className="h-3.5 w-3.5" /> Recent voting record
            </div>
            {recentVotes.length > 0 ? (
              <ul className="mt-2 space-y-2">
                {recentVotes.map((v) => {
                  const yea = v.position === "Yea";
                  return (
                    <li
                      key={v.id}
                      className="flex items-start gap-2 rounded-lg border border-border/60 bg-card p-2"
                    >
                      <span
                        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                          yea
                            ? "bg-success/15 text-success"
                            : v.position === "Nay"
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
              <p className="mt-2 rounded-lg border border-dashed border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                Recent voting record is available in the full profile.
              </p>
            )}
          </div>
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
          <button
            type="button"
            onClick={handleViewProfile}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            View Full Profile
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );

  return createPortal(node, document.body);
};

const Stat = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <div className="rounded-lg border border-border/60 bg-card p-2.5">
    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
      {label}
    </p>
    <p className="font-display text-xl font-bold leading-none mt-1">{value}</p>
    {hint && <p className="mt-1 text-[10px] text-muted-foreground">{hint}</p>}
  </div>
);
