import React, { useState } from "react";
import { Leader } from "../types";
import { fetchLocalLeadersByZip } from "../lib/api";
import { FundingRow } from "./FundingRow";

// LevelConfig inline since we removed the separate file
const LEVEL_LABELS: Record<string, string> = {
  federal: "Federal", state: "State", county: "County", city: "City", district: "District"
};
const LEVEL_COLORS: Record<string, string> = {
  federal: "#dc3545", state: "#0d6efd", county: "#7c3aed", city: "#16a34a", district: "#ea580c"
};

export const LocalSearchView: React.FC = () => {
  const [zip, setZip] = useState("");
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!zip.trim()) return;
    setIsLoading(true);
    setError("");
    setSearched(true);
    const results = await fetchLocalLeadersByZip(zip.trim());
    if (results.length === 0) setError("No results found. Check your zip code or API key.");
    setLeaders(results);
    setIsLoading(false);
  };

  const byLevel = leaders.reduce<Record<string, Leader[]>>((acc, l) => {
    const lvl = l.level as string;
    if (!acc[lvl]) acc[lvl] = [];
    acc[lvl].push(l);
    return acc;
  }, {});

  return (
    <div style={{ flex: 1, overflowY: "auto", background: "#0a0e1a", padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <div>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: "#b8943c", letterSpacing: "0.3em", textTransform: "uppercase", marginBottom: 8 }}>Your Representatives</div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 900, color: "#f0d878", margin: 0, lineHeight: 1.1 }}>Local Leaders</h2>
        <p style={{ fontSize: 12, color: "rgba(232,228,216,0.45)", marginTop: 6 }}>Enter your zip code to see every elected official representing you at every level of government.</p>
      </div>

      {/* Search box */}
      <div style={{ display: "flex", gap: 10, maxWidth: 420 }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, background: "rgba(20,25,40,0.8)", border: "1px solid rgba(184,148,60,0.25)", borderRadius: 4, padding: "0 14px" }}>
          <span style={{ color: "rgba(184,148,60,0.5)", fontSize: 14 }}>📍</span>
          <input
            type="text"
            value={zip}
            onChange={e => setZip(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            placeholder="Enter zip code (e.g. 30309)"
            maxLength={10}
            style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, color: "#e8e4d8", letterSpacing: "0.05em", padding: "12px 0" }}
          />
        </div>
        <button
          onClick={handleSearch}
          disabled={isLoading}
          style={{ padding: "12px 20px", background: "rgba(184,148,60,0.15)", border: "1px solid rgba(184,148,60,0.4)", color: "#f0d878", borderRadius: 4, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase", transition: "all 0.2s" }}
        >
          {isLoading ? "…" : "Search"}
        </button>
      </div>

      {error && <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: "#e57373", letterSpacing: "0.05em" }}>⚠ {error}</div>}

      {/* Results */}
      {searched && !isLoading && leaders.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {["federal", "state", "county", "city", "district"].map(level => {
            const lvlLeaders = byLevel[level];
            if (!lvlLeaders?.length) return null;
            const color = LEVEL_COLORS[level];
            return (
              <div key={level}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <div style={{ height: 1, flex: 1, background: `${color}30` }} />
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, letterSpacing: "0.2em", textTransform: "uppercase", color, padding: "3px 10px", background: `${color}15`, border: `1px solid ${color}35`, borderRadius: 2 }}>
                    {LEVEL_LABELS[level]} · {lvlLeaders.length} official{lvlLeaders.length > 1 ? "s" : ""}
                  </div>
                  <div style={{ height: 1, flex: 1, background: `${color}30` }} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 10 }}>
                  {lvlLeaders.map(leader => (
                    <div key={leader.id} style={{ background: "rgba(14,18,32,0.95)", border: `1px solid ${color}25`, borderRadius: 4, padding: "12px 14px", borderTop: `2px solid ${color}` }}>
                      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                        <div style={{ width: 38, height: 38, borderRadius: "50%", background: `${color}18`, border: `1px solid ${color}35`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                          {leader.avatar}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 14, fontWeight: 700, color: "#f0e8c8", marginBottom: 1 }}>{leader.name}</div>
                          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, color, letterSpacing: "0.05em", marginBottom: 4 }}>{leader.title}</div>
                          {leader.party && <div style={{ fontSize: 9, color: "rgba(232,228,216,0.4)" }}>{leader.party}</div>}
                          {leader.phone && <div style={{ fontSize: 9, color: "rgba(184,148,60,0.5)", marginTop: 3 }}>📞 {leader.phone}</div>}
                          {leader.website && (
                            <a href={leader.website} target="_blank" rel="noopener noreferrer" style={{ fontSize: 9, color: color, textDecoration: "none", display: "block", marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              🌐 Official website ↗
                            </a>
                          )}
                          <FundingRow leader={leader} color={color} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {searched && !isLoading && leaders.length === 0 && !error && (
        <div style={{ textAlign: "center", padding: "48px 0", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "rgba(184,148,60,0.3)", letterSpacing: "0.1em" }}>
          Add your VITE_GOOGLE_CIVIC_API_KEY to enable live results.
        </div>
      )}

      {!searched && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 8, maxWidth: 600 }}>
          {["Federal", "State", "County", "City", "District"].map((lvl, i) => {
            const colors = Object.values(LEVEL_COLORS);
            return (
              <div key={lvl} style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${colors[i]}20`, borderRadius: 4, padding: "12px 14px" }}>
                <div style={{ fontSize: 20, marginBottom: 6 }}>{["🏛️","⭐","🏢","🏙️","📋"][i]}</div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: colors[i], textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 3 }}>{lvl}</div>
                <div style={{ fontSize: 9, color: "rgba(232,228,216,0.35)" }}>
                  {["President, Senate, House","Governor, Legislature","Commissioners, Sheriff","Mayor, Council","School Board, Districts"][i]}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
