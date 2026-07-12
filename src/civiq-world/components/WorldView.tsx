import React, { useCallback, useMemo, useRef, useState } from "react";
import type mapboxgl from "mapbox-gl";
import { WorldMap } from "./WorldMap";
import { COUNTRY_DATA } from "../data/countries";
import { prefetchWorldLeaders } from "../lib/api";
import { PanelManagerProvider, usePanels } from "@/components/world/PanelManager";
import { CountryPanelOverlay } from "@/components/world/CountryPanelOverlay";
import { RepIQCard } from "@/components/world/RepIQCard";
import { ZipDrillBar } from "@/components/world/ZipDrillBar";
import { useIsMobile } from "@/hooks/use-mobile";

const BORDER = "#1E2D45";
const ACCENT = "#1D6FE8";
const MUTED = "#8899BB";
const TEXT = "#F9FAFB";
const GLASS = "rgba(17,24,39,0.85)";

const WorldViewInner: React.FC = () => {
  const { country, rep, anyOpen, openCountry, closeCountry } = usePanels();
  const [search, setSearch] = useState("");
  const [showQuick, setShowQuick] = useState(false);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const isMobile = useIsMobile();

  const handleMapReady = useCallback((m: mapboxgl.Map) => { mapRef.current = m; }, []);

  const handleSelect = useCallback((code: string) => {
    const c = COUNTRY_DATA[code];
    if (!c) return;
    openCountry(c);
    const map = mapRef.current;
    if (map) map.flyTo({ center: [c.lng, c.lat], zoom: 3.2, duration: 1400 });
  }, [openCountry]);

  const filtered = useMemo(() => {
    if (!search.trim()) return [] as string[];
    const q = search.toLowerCase();
    return Object.values(COUNTRY_DATA)
      .filter((c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q) || c.capital.toLowerCase().includes(q))
      .map((c) => c.code);
  }, [search]);

  const resetView = () => {
    mapRef.current?.flyTo({ center: [0, 20], zoom: 1.4, duration: 1200 });
  };

  return (
    <div style={{ position: "relative", width: "100%", height: "100vh", overflow: "hidden", background: "#0A0E1A" }}>
      {/* Globe fills everything */}
      <div style={{ position: "absolute", inset: 0 }}>
        <WorldMap
          countries={COUNTRY_DATA}
          selectedCode={country?.code ?? null}
          onSelectCountry={handleSelect}
          paused={anyOpen}
          onMapReady={handleMapReady}
        />
      </div>

      {/* Top search pill */}
      <div style={{
        position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)",
        zIndex: 25, display: "flex", alignItems: "center", gap: 10,
        background: GLASS, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
        border: `1px solid ${BORDER}`, borderRadius: 999, padding: "8px 14px",
        minWidth: isMobile ? "min(90vw, 320px)" : 380,
      }}>
        <span style={{ color: MUTED, fontSize: 13 }}>🔍</span>
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setShowQuick(true); }}
          onFocus={() => setShowQuick(true)}
          placeholder="Search country, region, capital…"
          style={{
            flex: 1, background: "transparent", border: "none", outline: "none",
            color: TEXT, fontFamily: "'DM Sans', sans-serif", fontSize: 13,
          }}
        />
        {search && (
          <button onClick={() => { setSearch(""); setShowQuick(false); }} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: 12 }}>✕</button>
        )}
      </div>

      {/* Quick-select dropdown */}
      {showQuick && filtered.length > 0 && (
        <div style={{
          position: "absolute", top: 66, left: "50%", transform: "translateX(-50%)",
          zIndex: 25, width: isMobile ? "min(90vw, 320px)" : 380,
          background: GLASS, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
          border: `1px solid ${BORDER}`, borderRadius: 12, padding: 6,
          maxHeight: 280, overflowY: "auto",
        }}>
          {filtered.slice(0, 20).map((code) => {
            const c = COUNTRY_DATA[code];
            return (
              <button
                key={code}
                onClick={() => { handleSelect(code); setShowQuick(false); setSearch(""); }}
                onMouseEnter={() => code !== "US" && prefetchWorldLeaders(c.name)}
                style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%",
                  padding: "8px 10px", background: "transparent", border: "none",
                  borderRadius: 8, cursor: "pointer", color: TEXT,
                  fontFamily: "'DM Sans', sans-serif", fontSize: 13, textAlign: "left",
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = "rgba(29,111,232,0.12)")}
                onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <span>{c.flag}</span>
                <span style={{ flex: 1 }}>{c.name}</span>
                <span style={{ color: MUTED, fontSize: 11 }}>{c.region}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom-left legend / controls */}
      <div style={{
        position: "absolute", left: 16, bottom: isMobile ? 88 : (country && !isMobile ? 96 : 96),
        zIndex: 15, display: "flex", flexDirection: "column", gap: 6,
      }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px",
          background: GLASS, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
          border: `1px solid ${ACCENT}55`, borderRadius: 999,
          fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: ACCENT,
        }}>
          <span>●</span><span>Leaders available</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <ControlBtn onClick={() => mapRef.current?.zoomIn()}>+</ControlBtn>
          <ControlBtn onClick={() => mapRef.current?.zoomOut()}>−</ControlBtn>
          <ControlBtn onClick={resetView}>⟲</ControlBtn>
        </div>
      </div>

      {/* Zip drill-down bar (bottom, always mounted) */}
      <ZipDrillBar isMobile={isMobile} />

      {/* Country panel (right or bottom sheet) */}
      {country && (
        <CountryPanelOverlay country={country} onClose={closeCountry} isMobile={isMobile} />
      )}

      {/* Rep IQ Card */}
      {rep && <RepIQCard rep={rep} isMobile={isMobile} />}
    </div>
  );
};

const ControlBtn: React.FC<{ children: React.ReactNode; onClick: () => void }> = ({ children, onClick }) => (
  <button
    onClick={onClick}
    style={{
      width: 32, height: 32, borderRadius: 8,
      background: GLASS, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
      border: `1px solid ${BORDER}`, color: TEXT, cursor: "pointer",
      fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Sans', sans-serif",
    }}
  >
    {children}
  </button>
);

export const WorldView: React.FC = () => (
  <PanelManagerProvider>
    <WorldViewInner />
  </PanelManagerProvider>
);
