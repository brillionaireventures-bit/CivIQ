import React, { useEffect, useState } from "react";
import type { CountryProfile } from "@/civiq-world/types";
import {
  fetchWorldLeaders,
  fetchRegionalLeaders,
  type WorldLeader,
  type WorldLeadersResponse,
} from "@/civiq-world/lib/api";
import { LocalSearchView } from "@/civiq-world/components/LocalSearchView";

interface Props {
  country: CountryProfile;
  onLeaderClick?: (leader: WorldLeader) => void;
}

const NAVY = "#0A0E1A";
const SURFACE = "#111827";
const BORDER = "#1E2D45";
const ACCENT = "#1D6FE8";
const MUTED = "#8899BB";
const TEXT = "#F9FAFB";

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

const CardSkeleton: React.FC = () => (
  <div style={{ minWidth: 240, height: 168, background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 12, opacity: 0.6 }} className="animate-pulse" />
);

const LeaderCard: React.FC<{ leader: WorldLeader; onClick?: () => void }> = ({ leader, onClick }) => (
  <div
    onClick={onClick}
    role={onClick ? "button" : undefined}
    tabIndex={onClick ? 0 : undefined}
    onKeyDown={onClick ? (e) => { if (e.key === "Enter") onClick(); } : undefined}
    style={{
      minWidth: 240,
      maxWidth: 260,
      background: SURFACE,
      border: `1px solid ${BORDER}`,
      borderRadius: 12,
      padding: 14,
      display: "flex",
      flexDirection: "column",
      gap: 8,
      flexShrink: 0,
      cursor: onClick ? "pointer" : "default",
    }}
  >
    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: "50%",
          background: `${ACCENT}22`,
          border: `1px solid ${ACCENT}55`,
          color: ACCENT,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Playfair Display', serif",
          fontWeight: 700,
          fontSize: 16,
          flexShrink: 0,
        }}
      >
        {initialsOf(leader.name)}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            color: TEXT,
            fontSize: 14,
            lineHeight: 1.2,
            wordBreak: "break-word",
          }}
        >
          {leader.name}
        </div>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: MUTED, marginTop: 2 }}>
          {leader.title}
        </div>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: MUTED, opacity: 0.75 }}>
          {leader.jurisdiction}
        </div>
      </div>
    </div>

    {leader.party && (
      <span
        style={{
          alignSelf: "flex-start",
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 10,
          padding: "2px 8px",
          borderRadius: 999,
          background: `${ACCENT}18`,
          color: ACCENT,
          border: `1px solid ${ACCENT}44`,
        }}
      >
        {leader.party}
      </span>
    )}

    {leader.keyIssues.length > 0 && (
      <ul style={{ margin: 0, paddingLeft: 16, color: "#CBD5E1", fontFamily: "'DM Sans', sans-serif", fontSize: 11, lineHeight: 1.4 }}>
        {leader.keyIssues.slice(0, 3).map((k, i) => (
          <li key={i} style={{ marginBottom: 2 }}>{k}</li>
        ))}
      </ul>
    )}

    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: MUTED }}>
        Term ends {leader.termEnd || "unknown"}
      </span>
    </div>

    {leader.currentHolder && (
      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "#FBBF24" }}>
        Google Search shows {leader.currentHolder} in this role now.
      </div>
    )}
    {leader.verified && leader.checkedWithSearch && (
      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: MUTED, fontStyle: "italic" }}>
        Checked with Google Search.
      </div>
    )}
    {!leader.verified && (
      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: MUTED, fontStyle: "italic" }}>
        AI-compiled — verify before citing.
      </div>
    )}
  </div>
);

const HScroll: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 6 }}>{children}</div>
);

export const CountryLeadersPanel: React.FC<Props> = ({ country, onLeaderClick }) => {
  const isUS = country.code === "US";

  const [national, setNational] = useState<WorldLeadersResponse | null>(null);
  const [loadingNational, setLoadingNational] = useState(false);

  const [regional, setRegional] = useState<WorldLeadersResponse | null>(null);
  const [loadingRegional, setLoadingRegional] = useState(false);
  const [regionalOpen, setRegionalOpen] = useState(false);

  useEffect(() => {
    if (isUS) return;
    let alive = true;
    setNational(null);
    setRegional(null);
    setRegionalOpen(false);
    setLoadingNational(true);
    fetchWorldLeaders(country.name).then((r) => {
      if (alive) {
        setNational(r);
        setLoadingNational(false);
      }
    });
    return () => {
      alive = false;
    };
  }, [country.code, country.name, isUS]);

  useEffect(() => {
    if (isUS || !regionalOpen || regional) return;
    let alive = true;
    setLoadingRegional(true);
    fetchRegionalLeaders(country.name).then((r) => {
      if (alive) {
        setRegional(r);
        setLoadingRegional(false);
      }
    });
    return () => {
      alive = false;
    };
  }, [regionalOpen, isUS, country.name, regional]);

  if (isUS) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, background: NAVY, borderRadius: 8 }}>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: MUTED, padding: "0 2px" }}>
          Enter your zip for your exact representatives with real vote-tracked data.
        </div>
        <div style={{ border: `1px solid ${BORDER}`, borderRadius: 8, overflow: "hidden" }}>
          <LocalSearchView />
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <div
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 9,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: ACCENT,
            marginBottom: 8,
          }}
        >
          National Leaders
        </div>
        {loadingNational ? (
          <HScroll>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </HScroll>
        ) : national && national.leaders.length > 0 ? (
          <HScroll>
            {national.leaders.map((l, i) => (
              <LeaderCard key={`${l.name}-${i}`} leader={l} onClick={onLeaderClick ? () => onLeaderClick(l) : undefined} />
            ))}
          </HScroll>
        ) : (
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: MUTED }}>
            No leader data available.
          </div>
        )}
      </div>

      {national?.legislature && (
        <div
          style={{
            background: SURFACE,
            border: `1px solid ${BORDER}`,
            borderRadius: 10,
            padding: 12,
          }}
        >
          <div
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 9,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: ACCENT,
              marginBottom: 6,
            }}
          >
            Legislature
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {(national.legislature.chambers ?? []).map((c, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: TEXT }}>
                <span>{c.name}</span>
                <span style={{ color: MUTED }}>{c.seats} seats</span>
              </div>
            ))}
            {national.legislature.nextElection && (
              <div style={{ marginTop: 4, fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: MUTED }}>
                Next election: {national.legislature.nextElection}
              </div>
            )}
          </div>
        </div>
      )}

      <div>
        <button
          onClick={() => setRegionalOpen((v) => !v)}
          style={{
            width: "100%",
            padding: "10px 12px",
            background: SURFACE,
            border: `1px solid ${BORDER}`,
            borderRadius: 10,
            color: TEXT,
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 12,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            cursor: "pointer",
          }}
        >
          <span>Regional Leaders</span>
          <span style={{ color: ACCENT }}>{regionalOpen ? "−" : "+"}</span>
        </button>
        {regionalOpen && (
          <div style={{ marginTop: 8 }}>
            {loadingRegional ? (
              <HScroll>
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </HScroll>
            ) : regional && regional.leaders.length > 0 ? (
              <HScroll>
                {regional.leaders.map((l, i) => (
                  <LeaderCard key={`${l.name}-${i}`} leader={l} onClick={onLeaderClick ? () => onLeaderClick(l) : undefined} />
                ))}
              </HScroll>
            ) : (
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: MUTED }}>
                No regional leader data available.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
