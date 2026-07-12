import React, { useState, useCallback } from "react";
import { WorldMap } from "./WorldMap";
import { CountryPanel } from "./CountryPanel";
import { COUNTRY_DATA } from "../data/countries";
import { prefetchWorldLeaders } from "../lib/api";

export const WorldView: React.FC = () => {
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSelectCountry = useCallback((code: string) => {
    setSelectedCode(prev => prev === code ? null : code);
  }, []);

  const selectedCountry = selectedCode ? COUNTRY_DATA[selectedCode] : null;

  // Filter countries by search
  const filteredCodes = searchQuery
    ? Object.values(COUNTRY_DATA).filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.capital.toLowerCase().includes(searchQuery.toLowerCase())
      ).map(c => c.code)
    : [];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "#0a0e1a" }}>
      {/* Top bar */}
      <div style={{ padding: "12px 20px", borderBottom: "1px solid rgba(184,148,60,0.1)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexShrink: 0 }}>
        <div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, color: "#b8943c", letterSpacing: "0.3em", textTransform: "uppercase", marginBottom: 2 }}>
            CivIQ · Global Intelligence
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 900, color: "#f0d878", margin: 0, lineHeight: 1 }}>
            World Leaders & Affairs
          </h2>
        </div>

        {/* Country search */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(20,25,40,0.8)", border: "1px solid rgba(184,148,60,0.2)", borderRadius: 4, padding: "6px 12px", minWidth: 220 }}>
          <span style={{ color: "rgba(184,148,60,0.5)", fontSize: 12 }}>🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search country, region…"
            style={{ background: "transparent", border: "none", outline: "none", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#e8e4d8", width: "100%" }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} style={{ background: "none", border: "none", color: "rgba(184,148,60,0.4)", cursor: "pointer", fontSize: 12, padding: 0 }}>✕</button>
          )}
        </div>

        {/* Live stats */}
        <div style={{ display: "flex", gap: 12, flexShrink: 0 }}>
          {[
            { label: "Countries", value: Object.keys(COUNTRY_DATA).length },
            { label: "Leaders", value: Object.values(COUNTRY_DATA).reduce((s, c) => s + c.leaders.length, 0) },
          ].map(({ label, value }) => (
            <div key={label} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 700, color: "#f0d878", lineHeight: 1 }}>{value}</div>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 7, color: "rgba(184,148,60,0.4)", letterSpacing: "0.1em", textTransform: "uppercase" }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Map + Panel */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Map area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>
          <WorldMap
            countries={COUNTRY_DATA}
            selectedCode={selectedCode}
            onSelectCountry={handleSelectCountry}
            searchQuery={searchQuery}
          />
          <div
            style={{
              position: "absolute",
              left: 12,
              bottom: 66,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 10px",
              background: "rgba(10,14,26,0.85)",
              border: "1px solid rgba(29,111,232,0.4)",
              borderRadius: 999,
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 10,
              color: "#1D6FE8",
              pointerEvents: "none",
            }}
          >
            <span>●</span>
            <span>Leaders available</span>
          </div>

          {/* Country quick-select chips (shows filtered results or all) */}
          <div style={{ padding: "10px 16px", borderTop: "1px solid rgba(184,148,60,0.08)", display: "flex", gap: 6, flexWrap: "wrap", background: "rgba(7,9,15,0.95)" }}>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 7, color: "rgba(184,148,60,0.35)", letterSpacing: "0.1em", textTransform: "uppercase", alignSelf: "center", marginRight: 4 }}>
              QUICK SELECT:
            </span>
            {(searchQuery ? filteredCodes : Object.keys(COUNTRY_DATA)).map(code => {
              const c = COUNTRY_DATA[code];
              const isSelected = selectedCode === code;
              return (
                <button
                  key={code}
                  onClick={() => handleSelectCountry(code)}
                  onMouseEnter={() => code !== "US" && prefetchWorldLeaders(c.name)}
                  style={{
                    padding: "3px 10px",
                    background: isSelected ? "rgba(184,148,60,0.18)" : "rgba(255,255,255,0.03)",
                    border: `1px solid ${isSelected ? "rgba(184,148,60,0.5)" : "rgba(255,255,255,0.07)"}`,
                    borderRadius: 3,
                    color: isSelected ? "#f0d878" : "rgba(232,228,216,0.55)",
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 9,
                    cursor: "pointer",
                    transition: "all 0.15s",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <span>{c.flag}</span>
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Country detail panel (slides in when a country is selected) */}
        {selectedCountry && (
          <CountryPanel
            country={selectedCountry}
            onClose={() => setSelectedCode(null)}
          />
        )}
      </div>
    </div>
  );
};
