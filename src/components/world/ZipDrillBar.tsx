import React, { useState } from "react";
import { fetchLocalLeadersByZip } from "@/civiq-world/lib/api";
import type { Leader } from "@/civiq-world/types";
import { usePanels } from "./PanelManager";

const SURFACE_RGBA = "rgba(17,24,39,0.94)";
const BORDER = "#1E2D45";
const ACCENT = "#1D6FE8";
const MUTED = "#8899BB";
const TEXT = "#F9FAFB";

export const ZipDrillBar: React.FC<{ isMobile?: boolean }> = ({ isMobile }) => {
  const { zipExpanded, toggleZip, openRep } = usePanels();
  const [zip, setZip] = useState("");
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!zip.trim()) return;
    setLoading(true);
    setSearched(true);
    const results = await fetchLocalLeadersByZip(zip.trim());
    setLeaders(results);
    setLoading(false);
  };

  const height = zipExpanded ? 320 : 56;

  return (
    <div
      style={{
        position: "absolute",
        left: isMobile ? 8 : 24,
        right: isMobile ? 8 : 24,
        bottom: isMobile ? 8 : 16,
        height,
        background: SURFACE_RGBA,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: `1px solid ${BORDER}`,
        borderRadius: 12,
        zIndex: 20,
        transition: "height 0.25s ease",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Collapsed bar */}
      <button
        onClick={() => toggleZip()}
        style={{
          height: 56,
          padding: "0 16px",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: TEXT,
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 13,
          fontWeight: 600,
          flexShrink: 0,
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: ACCENT }}>📍</span>
          US Zip Lookup — your exact representatives
        </span>
        <span style={{ color: ACCENT }}>{zipExpanded ? "▾" : "▴"}</span>
      </button>

      {zipExpanded && (
        <div style={{ flex: 1, borderTop: `1px solid ${BORDER}`, padding: 14, display: "flex", flexDirection: "column", gap: 10, overflow: "hidden" }}>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Enter zip (e.g. 30314)"
              maxLength={10}
              style={{
                flex: 1,
                padding: "10px 12px",
                background: "rgba(10,14,26,0.7)",
                border: `1px solid ${BORDER}`,
                borderRadius: 8,
                color: TEXT,
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 13,
                outline: "none",
              }}
            />
            <button
              onClick={handleSearch}
              disabled={loading || !zip.trim()}
              style={{
                padding: "10px 16px",
                background: ACCENT,
                border: "none",
                borderRadius: 8,
                color: "#fff",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 13,
                fontWeight: 600,
                cursor: loading || !zip.trim() ? "not-allowed" : "pointer",
                opacity: loading || !zip.trim() ? 0.6 : 1,
              }}
            >
              {loading ? "…" : "Search"}
            </button>
          </div>

          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
            {loading && (
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: MUTED, textAlign: "center", padding: 16 }}>
                Loading representatives…
              </div>
            )}
            {!loading && searched && leaders.length === 0 && (
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: MUTED, textAlign: "center", padding: 16 }}>
                No results. Check the zip code.
              </div>
            )}
            {leaders.map((l) => (
              <button
                key={l.id}
                onClick={() => openRep({ kind: "local", leader: l })}
                style={{
                  textAlign: "left",
                  padding: "10px 12px",
                  background: "rgba(15,20,32,0.85)",
                  border: `1px solid ${BORDER}`,
                  borderRadius: 8,
                  cursor: "pointer",
                  color: TEXT,
                  fontFamily: "'DM Sans', sans-serif",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{l.name}</span>
                  <span style={{ fontSize: 11, color: MUTED }}>{l.title} · {l.jurisdiction}</span>
                </span>
                {l.party && (
                  <span style={{
                    alignSelf: "center",
                    fontSize: 10, padding: "2px 8px", borderRadius: 999,
                    background: `${ACCENT}18`, color: ACCENT, border: `1px solid ${ACCENT}44`,
                  }}>{l.party}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
