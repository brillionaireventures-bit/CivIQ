import React, { useEffect, useState } from "react";
import type { Leader } from "../types";
import { fetchCampaignFinance, type CampaignFinance } from "../lib/api";

export const FundingRow: React.FC<{ leader: Leader; color?: string }> = ({ leader, color = "#f0d878" }) => {
  const [data, setData] = useState<CampaignFinance | null | "loading" | "error">("loading");

  useEffect(() => {
    if ((leader.countryCode && leader.countryCode !== "US") || leader.level === "international") {
      setData(null);
      return;
    }
    let cancelled = false;
    fetchCampaignFinance(leader)
      .then((r) => { if (!cancelled) setData(r); })
      .catch(() => { if (!cancelled) setData("error"); });
    return () => { cancelled = true; };
  }, [leader.id]);

  if (data === null) return null;

  const baseStyle: React.CSSProperties = {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 9,
    color: "rgba(232,228,216,0.6)",
    marginTop: 4,
    display: "flex",
    alignItems: "center",
    gap: 6,
  };

  if (data === "loading") {
    return <div style={baseStyle}><span>💰</span><span style={{ opacity: 0.5 }}>Funding…</span></div>;
  }
  if (data === "error" || !data || !data.total_raised) {
    return <div style={baseStyle}><span>💰</span><span>Funding —</span></div>;
  }
  const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const industries = (data.top_industries ?? []).slice(0, 2).join(", ");
  return (
    <div style={baseStyle}>
      <span>💰</span>
      <span style={{ color }}>{fmt.format(data.total_raised)}</span>
      {industries && <span style={{ opacity: 0.5 }}>· {industries}</span>}
    </div>
  );
};
