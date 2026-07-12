import React, { useEffect, useState } from "react";
import type { Leader } from "@/civiq-world/types";
import { enrichLeaderBio, fetchCampaignFinance, type WorldLeader } from "@/civiq-world/lib/api";
import { usePanels, type RepLike } from "./PanelManager";

const SURFACE_RGBA = "rgba(17,24,39,0.94)";
const BORDER = "#1E2D45";
const ACCENT = "#1D6FE8";
const MUTED = "#8899BB";
const TEXT = "#F9FAFB";

const initialsOf = (name: string) =>
  name.split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();

interface Props {
  rep: RepLike;
  isMobile?: boolean;
}

// Convert either shape to a common view model.
function normalize(rep: RepLike) {
  if (rep.kind === "world") {
    const l = rep.leader as WorldLeader;
    return {
      name: l.name,
      title: l.title,
      jurisdiction: l.jurisdiction,
      party: l.party,
      termEnd: l.termEnd,
      keyIssues: l.keyIssues ?? [],
      verified: l.verified,
      isUS: false,
      leader: null as Leader | null,
    };
  }
  const l = rep.leader as Leader;
  return {
    name: l.name,
    title: l.title,
    jurisdiction: l.jurisdiction,
    party: l.party ?? "",
    termEnd: l.termEnd ?? l.term ?? "",
    keyIssues: l.issues ?? [],
    verified: true,
    isUS: (l.countryCode ?? "US") === "US",
    leader: l,
  };
}

export const RepIQCard: React.FC<Props> = ({ rep, isMobile }) => {
  const { closeRep } = usePanels();
  const v = normalize(rep);
  const [bio, setBio] = useState<string | null>(rep.kind === "local" ? (rep.leader as Leader).bio || null : null);
  const [loadingBio, setLoadingBio] = useState(false);
  const [finance, setFinance] = useState<{ total_raised: number; top_industries: string[] } | null>(null);

  useEffect(() => {
    let alive = true;
    if (!bio) {
      setLoadingBio(true);
      // Reuse enrichLeaderBio: needs a Leader-shaped input
      const asLeader: Leader = v.leader ?? {
        id: `world-${v.name}`,
        name: v.name,
        title: v.title,
        level: "national",
        jurisdiction: v.jurisdiction,
        party: v.party,
        avatar: "",
        avatarBg: "",
        bio: "",
        issues: v.keyIssues,
      };
      enrichLeaderBio(asLeader).then((r) => {
        if (!alive) return;
        setBio(r.bio || "");
        setLoadingBio(false);
      });
    }
    if (v.isUS && v.leader) {
      fetchCampaignFinance(v.leader).then((r) => { if (alive) setFinance(r); });
    }
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rep]);

  const containerStyle: React.CSSProperties = isMobile
    ? {
        position: "absolute",
        left: 0, right: 0, bottom: 0,
        height: "70vh",
        background: SURFACE_RGBA,
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderTop: `1px solid ${BORDER}`,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        zIndex: 40,
        boxShadow: "0 -20px 60px rgba(0,0,0,0.6)",
        display: "flex",
        flexDirection: "column",
        animation: "cvqRepUp 0.28s ease-out",
      }
    : {
        position: "absolute",
        left: 24,
        bottom: 24,
        width: 380,
        maxHeight: "calc(100vh - 48px)",
        background: SURFACE_RGBA,
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        border: `1px solid ${BORDER}`,
        borderRadius: 14,
        zIndex: 40,
        boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
        display: "flex",
        flexDirection: "column",
        animation: "cvqRepUp 0.28s ease-out",
      };

  return (
    <div style={containerStyle}>
      <style>{`@keyframes cvqRepUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>

      <div style={{ padding: 18, borderBottom: `1px solid ${BORDER}`, display: "flex", gap: 12, alignItems: "flex-start" }}>
        <div style={{
          width: 56, height: 56, borderRadius: "50%", flexShrink: 0,
          background: `${ACCENT}22`, border: `1px solid ${ACCENT}55`, color: ACCENT,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 20,
        }}>
          {initialsOf(v.name)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: 20, color: TEXT, lineHeight: 1.15 }}>
            {v.name}
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: MUTED, marginTop: 3 }}>
            {v.title}
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: MUTED, opacity: 0.75 }}>
            {v.jurisdiction}
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
            {v.party && (
              <span style={{
                fontFamily: "'DM Sans', sans-serif", fontSize: 10,
                padding: "2px 8px", borderRadius: 999,
                background: `${ACCENT}18`, color: ACCENT, border: `1px solid ${ACCENT}44`,
              }}>{v.party}</span>
            )}
            {v.termEnd && (
              <span style={{
                fontFamily: "'DM Sans', sans-serif", fontSize: 10,
                padding: "2px 8px", borderRadius: 999,
                background: "rgba(255,255,255,0.04)", color: MUTED, border: `1px solid ${BORDER}`,
              }}>Term ends {v.termEnd}</span>
            )}
          </div>
        </div>
        <button
          onClick={closeRep}
          aria-label="Close rep card"
          style={{ background: "transparent", border: `1px solid ${BORDER}`, color: MUTED, borderRadius: 6, width: 28, height: 28, cursor: "pointer", fontSize: 14 }}
        >
          ✕
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
        {v.keyIssues.length > 0 && (
          <section>
            <SectionLabel>Key Issues</SectionLabel>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {v.keyIssues.slice(0, 3).map((k, i) => (
                <span key={i} style={{
                  fontFamily: "'DM Sans', sans-serif", fontSize: 11,
                  padding: "4px 10px", borderRadius: 999,
                  background: "rgba(255,255,255,0.04)", color: "#CBD5E1", border: `1px solid ${BORDER}`,
                }}>{k}</span>
              ))}
            </div>
          </section>
        )}

        <section>
          <SectionLabel>Bio</SectionLabel>
          {loadingBio && !bio ? (
            <div style={{ height: 64, background: "rgba(255,255,255,0.03)", border: `1px solid ${BORDER}`, borderRadius: 8 }} className="animate-pulse" />
          ) : (
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#CBD5E1", lineHeight: 1.6, margin: 0 }}>
              {bio || "No bio available."}
            </p>
          )}
        </section>

        {v.isUS && finance && (
          <section>
            <SectionLabel>Campaign Finance</SectionLabel>
            <div style={{ background: "rgba(15,20,32,0.85)", border: `1px solid ${BORDER}`, borderRadius: 8, padding: 12 }}>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: TEXT }}>
                Total raised: <strong style={{ color: ACCENT }}>${finance.total_raised.toLocaleString()}</strong>
              </div>
              {finance.top_industries?.length > 0 && (
                <div style={{ marginTop: 6, fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: MUTED }}>
                  Top industries: {finance.top_industries.slice(0, 3).join(", ")}
                </div>
              )}
            </div>
          </section>
        )}

        {v.isUS && v.leader && (v.leader.phone || v.leader.email || v.leader.website) && (
          <section>
            <SectionLabel>Contact</SectionLabel>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#CBD5E1" }}>
              {v.leader.phone && <div>📞 {v.leader.phone}</div>}
              {v.leader.email && <div>✉️ {v.leader.email}</div>}
              {v.leader.website && <a href={v.leader.website} target="_blank" rel="noopener noreferrer" style={{ color: ACCENT }}>🌐 Website</a>}
            </div>
          </section>
        )}

        {!v.verified && (
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: MUTED, fontStyle: "italic", padding: "8px 10px", background: "rgba(255,255,255,0.03)", border: `1px solid ${BORDER}`, borderRadius: 6 }}>
            AI-compiled — verify before citing.
          </div>
        )}
      </div>
    </div>
  );
};

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{
    fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 700,
    letterSpacing: "0.15em", textTransform: "uppercase", color: ACCENT, marginBottom: 8,
  }}>
    {children}
  </div>
);
