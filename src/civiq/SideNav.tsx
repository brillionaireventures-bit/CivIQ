import React from "react";
import { NavSection } from "../types";

interface SideNavProps {
  active: NavSection;
  onChange: (section: NavSection) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: string; description: string }[] = [
  { id: "world",    icon: "🌍", label: "World",    description: "Global leaders & intelligence" },
  { id: "local",    icon: "📍", label: "Local",    description: "Your zip code officials" },
  { id: "congress", icon: "🏛️", label: "Congress",  description: "US Senate & House tracker" },
  { id: "votes",    icon: "🗳️", label: "Votes",    description: "Recent & upcoming votes" },
  { id: "news",     icon: "📰", label: "News",     description: "Nonpartisan news feed" },
  { id: "civics",   icon: "📚", label: "Civics",   description: "How government works" },
  { id: "action",   icon: "✊", label: "Action",   description: "Contact reps & act" },
];

export const SideNav: React.FC<SideNavProps> = ({ active, onChange, collapsed = false, onToggleCollapse }) => {
  return (
    <nav
      style={{
        width: collapsed ? 56 : 200,
        minHeight: "100vh",
        background: "#07090f",
        borderRight: "1px solid rgba(184,148,60,0.12)",
        display: "flex",
        flexDirection: "column",
        padding: "16px 0",
        transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
        overflow: "hidden",
        flexShrink: 0,
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      {/* Logo / Brand */}
      <div
        style={{
          padding: collapsed ? "0 12px 20px" : "0 16px 20px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          borderBottom: "1px solid rgba(184,148,60,0.1)",
          marginBottom: 8,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            background: "linear-gradient(135deg, #b8943c, #f0d878)",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            flexShrink: 0,
          }}
        >
          ⚡
        </div>
        {!collapsed && (
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 900, color: "#f0d878", lineHeight: 1 }}>CivIQ</div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 7, color: "rgba(184,148,60,0.5)", letterSpacing: "0.2em", textTransform: "uppercase" }}>Civic Intelligence</div>
          </div>
        )}
      </div>

      {/* Nav items */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2, padding: "0 8px" }}>
        {NAV_ITEMS.map(({ id, icon, label, description }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              title={collapsed ? `${label} — ${description}` : undefined}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: collapsed ? "10px 0" : "9px 10px",
                justifyContent: collapsed ? "center" : "flex-start",
                background: isActive ? "rgba(184,148,60,0.12)" : "transparent",
                border: isActive ? "1px solid rgba(184,148,60,0.25)" : "1px solid transparent",
                borderRadius: 6,
                cursor: "pointer",
                transition: "all 0.15s",
                width: "100%",
                textAlign: "left",
              }}
            >
              <span style={{ fontSize: 16, flexShrink: 0, filter: isActive ? "none" : "grayscale(40%)" }}>{icon}</span>
              {!collapsed && (
                <div style={{ overflow: "hidden" }}>
                  <div style={{
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    fontSize: 12,
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? "#f0d878" : "rgba(232,228,216,0.6)",
                    lineHeight: 1.2,
                  }}>{label}</div>
                  <div style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 8,
                    color: isActive ? "rgba(184,148,60,0.7)" : "rgba(184,148,60,0.3)",
                    letterSpacing: "0.05em",
                    marginTop: 1,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}>{description}</div>
                </div>
              )}
              {isActive && !collapsed && (
                <div style={{ marginLeft: "auto", width: 4, height: 4, borderRadius: "50%", background: "#f0d878", flexShrink: 0 }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Collapse toggle */}
      <div style={{ padding: "12px 8px 0", borderTop: "1px solid rgba(184,148,60,0.1)" }}>
        <button
          onClick={onToggleCollapse}
          style={{
            width: "100%",
            padding: "8px",
            background: "transparent",
            border: "1px solid rgba(184,148,60,0.15)",
            borderRadius: 6,
            color: "rgba(184,148,60,0.45)",
            fontSize: 13,
            cursor: "pointer",
            transition: "all 0.15s",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <span style={{ transform: collapsed ? "rotate(180deg)" : "none", display: "inline-block", transition: "transform 0.3s" }}>◀</span>
          {!collapsed && <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, letterSpacing: "0.1em" }}>COLLAPSE</span>}
        </button>
      </div>
    </nav>
  );
};
