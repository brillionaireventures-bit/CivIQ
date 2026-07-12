import React from "react";
import type { Leader } from "@/civiq-world/types";

const SURFACE = "rgba(17,24,39,0.92)";
const BORDER = "#1E2D45";
const ACCENT = "#1D6FE8";
const GOLD = "#F0D878";
const MUTED = "#8899BB";
const TEXT = "#F9FAFB";

interface Props {
  leaders: Leader[];
  state?: string;
  district?: string;
  city?: string;
  onClose: () => void;
  onLeaderClick: (l: Leader) => void;
  isMobile?: boolean;
}

const LEVEL_ORDER: Array<Leader["level"]> = ["federal", "national", "state", "county", "city", "district", "international"];
const LEVEL_LABEL: Partial<Record<Leader["level"], string>> = {
  federal: "Federal", national: "Federal", state: "State",
  county: "Local", city: "Local", district: "Local",
};

function isHouseRep(l: Leader): boolean {
  const t = (l.title ?? "").toLowerCase();
  return t.includes("representative") || t.includes("house");
}

export const LocalRepsPanel: React.FC<Props> = ({
  leaders, state, district, city, onClose, onLeaderClick, isMobile,
}) => {
  // Sort: your-district House rep first
  const sorted = [...leaders].sort((a, b) => {
    const aYours = isHouseRep(a) && a.district === district ? -1 : 0;
    const bYours = isHouseRep(b) && b.district === district ? -1 : 0;
    return aYours - bYours;
  });

  const groups = new Map<string, Leader[]>();
  for (const l of sorted) {
    const label = LEVEL_LABEL[l.level] ?? "Other";
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(l);
  }

  const container: React.CSSProperties = isMobile
    ? {
        position: "absolute", left: 0, right: 0, bottom: 0, height: "60vh",
        background: SURFACE, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
        borderTop: `1px solid ${BORDER}`, borderTopLeftRadius: 16, borderTopRightRadius: 16,
        display: "flex", flexDirection: "column", zIndex: 30,
        boxShadow: "0 -20px 60px rgba(0,0,0,0.5)", animation: "cvqPanelUp 0.28s ease-out",
      }
    : {
        position: "absolute", top: 0, right: 0, bottom: 0, width: 380,
        background: SURFACE, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
        borderLeft: `1px solid ${BORDER}`, display: "flex", flexDirection: "column", zIndex: 30,
        boxShadow: "-20px 0 60px rgba(0,0,0,0.5)", animation: "cvqPanelIn 0.28s ease-out",
      };

  const header = state && district ? `${state}-${district}` : state || "Your District";

  return (
    <div style={container}>
      <style>{`
        @keyframes cvqPanelIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes cvqPanelUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
      {isMobile && (
        <div style={{ display: "flex", justifyContent: "center", padding: "8px 0 4px" }}>
          <div style={{ width: 40, height: 4, borderRadius: 2, background: BORDER }} />
        </div>
      )}
      <div style={{ padding: "18px 18px 12px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 900, color: TEXT, lineHeight: 1.1 }}>
            {header}
          </div>
          {city && (
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: MUTED, marginTop: 2 }}>
              {city}
            </div>
          )}
        </div>
        <button
          onClick={onClose}
          aria-label="Close reps panel"
          style={{ background: "transparent", border: `1px solid ${BORDER}`, color: MUTED, borderRadius: 6, width: 28, height: 28, cursor: "pointer", fontSize: 14 }}
        >
          ✕
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        {sorted.length === 0 && (
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: MUTED, margin: 0 }}>
            No representatives found for this ZIP.
          </p>
        )}
        {LEVEL_ORDER.map((lvl) => {
          const label = LEVEL_LABEL[lvl];
          if (!label) return null;
          const items = groups.get(label);
          if (!items || items.length === 0) return null;
          // Avoid rendering duplicate groups when federal+national both map to Federal
          groups.delete(label);
          return (
            <section key={label} style={{ marginBottom: 18 }}>
              <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: MUTED, margin: "0 0 8px" }}>
                {label}
              </h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                {items.map((l) => {
                  const yours = isHouseRep(l) && l.district === district;
                  return (
                    <li key={l.id}>
                      <button
                        type="button"
                        onClick={() => onLeaderClick(l)}
                        style={{
                          width: "100%", display: "flex", alignItems: "center", gap: 10,
                          padding: 10, background: "rgba(15,20,32,0.85)",
                          border: `1px solid ${BORDER}`, borderLeft: `3px solid ${yours ? GOLD : ACCENT}`,
                          borderRadius: 8, cursor: "pointer", textAlign: "left",
                        }}
                      >
                        {l.photoUrl ? (
                          <img src={l.photoUrl} alt={l.name} style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} />
                        ) : (
                          <div style={{ width: 40, height: 40, borderRadius: "50%", background: l.avatarBg || ACCENT, color: TEXT, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14 }}>
                            {(l.name ?? "?")[0]}
                          </div>
                        )}
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, color: TEXT }}>{l.name}</span>
                            {yours && (
                              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", color: "#1A1200", background: GOLD, padding: "2px 6px", borderRadius: 4 }}>
                                YOUR DISTRICT
                              </span>
                            )}
                          </div>
                          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: MUTED, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {l.title}{l.party ? ` · ${l.party}` : ""}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
};
