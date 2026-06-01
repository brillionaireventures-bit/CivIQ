import React, { useState } from "react";
import { SideNav } from "./SideNav";
import { WorldView } from "./WorldView";
import { LocalSearchView } from "./LocalSearchView";
import { NavSection } from "../types";

// Placeholder panels for sections not yet built
const PlaceholderView: React.FC<{ title: string; icon: string; description: string }> = ({ title, icon, description }) => (
  <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0e1a", flexDirection: "column", gap: 12 }}>
    <div style={{ fontSize: 48, filter: "grayscale(30%)" }}>{icon}</div>
    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: "#f0d878", margin: 0 }}>{title}</h2>
    <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "rgba(184,148,60,0.45)", letterSpacing: "0.1em", textAlign: "center", maxWidth: 280 }}>
      {description}
    </p>
    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, color: "rgba(184,148,60,0.25)", border: "1px solid rgba(184,148,60,0.15)", padding: "5px 12px", borderRadius: 2, letterSpacing: "0.15em", textTransform: "uppercase" }}>
      Coming in next sprint
    </div>
  </div>
);

export const CivIQApp: React.FC = () => {
  const [activeSection, setActiveSection] = useState<NavSection>("world");
  const [navCollapsed, setNavCollapsed] = useState(false);

  const renderSection = () => {
    switch (activeSection) {
      case "world":
        return <WorldView />;
      case "local":
        return <LocalSearchView />;
      case "congress":
        return <PlaceholderView title="Congress Tracker" icon="🏛️" description="Track every Senate and House vote in real time. See how your reps voted on issues you care about." />;
      case "votes":
        return <PlaceholderView title="Vote Tracker" icon="🗳️" description="Follow upcoming and recent votes across all levels of government." />;
      case "news":
        return <PlaceholderView title="Nonpartisan News" icon="📰" description="Curated, balanced news from across the political spectrum — no spin, just signal." />;
      case "civics":
        return <PlaceholderView title="Civic Education" icon="📚" description="Learn how government works at every level. Bills, budgets, rights — explained clearly." />;
      case "action":
        return <PlaceholderView title="Take Action" icon="✊" description="Contact your reps, sign petitions, register to vote, and find civic events near you." />;
      default:
        return <WorldView />;
    }
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "#07090f",
        color: "#e8e4d8",
        fontFamily: "'IBM Plex Sans', sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Global font import — add to index.html in production */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #07090f; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(184,148,60,0.2); border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(184,148,60,0.4); }
      `}</style>

      {/* Side navigation */}
      <SideNav
        active={activeSection}
        onChange={setActiveSection}
        collapsed={navCollapsed}
        onToggleCollapse={() => setNavCollapsed(prev => !prev)}
      />

      {/* Main content */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {renderSection()}
      </main>
    </div>
  );
};

export default CivIQApp;
