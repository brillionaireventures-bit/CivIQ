// CivIQ Feed — visual primitives.
// Colors stay literal here because the Feed app is a fully self-themed dark surface
// distinct from the rest of the project's design system.
import { Award, ShieldCheck, Sparkles } from "lucide-react";
import { tierConfig, tierForScore, type User, type PoliticalOutlook } from "../data";

/* Brand palette (Feed-only) */
export const NAVY = "#0A1628";
export const NAVY_2 = "#0F1F36";
export const NAVY_3 = "#162B47";
export const BLUE = "#2B7FE0";
export const BLUE_SOFT = "#3D90F0";
export const GOLD = "#F5A623";
export const INK = "#E6EDF7";
export const MUTED = "#8A9AB5";

/* ---------------- CIVIC INDEX BADGE ---------------- */
export const CivicIndexBadge = ({
  score,
  size = "sm",
}: {
  score: number;
  size?: "xs" | "sm" | "md" | "lg";
}) => {
  const tier = tierForScore(score);
  const cfg = tierConfig(tier);
  const sizing =
    size === "xs"
      ? "h-5 px-1.5 text-[9px] gap-1"
      : size === "sm"
      ? "h-6 px-2 text-[10px] gap-1"
      : size === "md"
      ? "h-7 px-2.5 text-xs gap-1.5"
      : "h-9 px-3 text-sm gap-2";

  return (
    <span
      className={`inline-flex items-center rounded-full font-bold ${sizing}`}
      style={{
        background: cfg.color,
        color: cfg.textOn,
        boxShadow: cfg.glow ? `0 0 0 2px ${GOLD}40, 0 4px 12px ${GOLD}40` : "none",
      }}
      title={`${cfg.label} · Civic Index ${score}`}
    >
      {cfg.glow ? (
        <Sparkles className="h-3 w-3" />
      ) : tier === "Newcomer" ? (
        <Award className="h-3 w-3 opacity-70" />
      ) : (
        <ShieldCheck className="h-3 w-3" />
      )}
      {score}
    </span>
  );
};

/* ---------------- TIER PILL (text only) ---------------- */
export const TierPill = ({ score }: { score: number }) => {
  const tier = tierForScore(score);
  const cfg = tierConfig(tier);
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold"
      style={{ background: `${cfg.color}26`, color: cfg.color }}
    >
      {cfg.label}
    </span>
  );
};

/* ---------------- POLITICAL OUTLOOK BADGE ---------------- */
export const OutlookBadge = ({ outlook, compact = false }: { outlook: PoliticalOutlook; compact?: boolean }) => {
  const valueColor =
    outlook.values.includes("Progressive") || outlook.values === "Center-Left"
      ? "#3D90F0"
      : outlook.values === "Moderate"
      ? "#F5A623"
      : outlook.values === "Libertarian"
      ? "#A87DF5"
      : "#E0653D";

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-md border ${compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]"} font-medium`}
      style={{ borderColor: `${valueColor}50`, background: `${valueColor}14`, color: INK }}
    >
      <span className="font-bold" style={{ color: valueColor }}>{outlook.values}</span>
      <span style={{ color: MUTED }}>·</span>
      <span className="truncate">{outlook.topIssues.join(" · ")}</span>
    </span>
  );
};

/* ---------------- AVATAR ---------------- */
export const Avatar = ({ user, size = 40 }: { user: User; size?: number }) => (
  <span
    className="inline-flex shrink-0 items-center justify-center rounded-full font-bold"
    style={{
      width: size,
      height: size,
      background: user.avatarBg,
      fontSize: size * 0.5,
      color: NAVY,
      boxShadow: `0 0 0 2px ${NAVY_2}`,
    }}
    aria-hidden
  >
    {user.avatar}
  </span>
);
