import React, { useState, useEffect } from "react";
import { CountryProfile, PanelTab, NewsItem, Leader } from "../types";
import { getStabilityColor, getStabilityLabel } from "../data/countries";
import { fetchCountryNews, generateCountryBriefing } from "../lib/api";
import { FundingRow } from "./FundingRow";

interface CountryPanelProps {
  country: CountryProfile;
  onClose: () => void;
}

const TABS: { id: PanelTab; label: string; icon: string }[] = [
  { id: "overview",  label: "Overview", icon: "🌐" },
  { id: "leaders",   label: "Leaders",  icon: "👤" },
  { id: "history",   label: "History",  icon: "📜" },
  { id: "news",      label: "News",     icon: "📰" },
];

const HISTORY_COLORS: Record<string, string> = {
  founding: "#f0d878",
  war: "#dc2626",
  reform: "#16a34a",
  crisis: "#ea580c",
  election: "#3b82f6",
  milestone: "#8b5cf6",
};

export const CountryPanel: React.FC<CountryPanelProps> = ({ country, onClose }) => {
  const [activeTab, setActiveTab] = useState<PanelTab>("overview");
  const [news, setNews] = useState<NewsItem[]>([]);
  const [briefing, setBriefing] = useState(country.currentSituation);
  const [loadingNews, setLoadingNews] = useState(false);
  const [loadingBriefing, setLoadingBriefing] = useState(false);

  const stabilityColor = getStabilityColor(country.stabilityIndex);
  const stabilityLabel = getStabilityLabel(country.stabilityIndex);

  useEffect(() => {
    setBriefing(country.currentSituation);
    setNews([]);
    setActiveTab("overview");
  }, [country.code]);

  useEffect(() => {
    if (activeTab === "news" && news.length === 0) {
      setLoadingNews(true);
      fetchCountryNews(country).then(items => {
        setNews(items);
        setLoadingNews(false);
      });
    }
    if (activeTab === "overview" && briefing === country.currentSituation) {
      setLoadingBriefing(true);
      generateCountryBriefing(country).then(text => {
        setBriefing(text);
        setLoadingBriefing(false);
      });
    }
  }, [activeTab, country.code]);

  return (
    <div
      style={{
        width: 340,
        minWidth: 300,
        maxWidth: 360,
        background: "#0a0d1a",
        borderLeft: "1px solid rgba(184,148,60,0.18)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
        flexShrink: 0,
        animation: "slideIn 0.25s ease-out",
      }}
    >
      <style>{`@keyframes slideIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`}</style>

      {/* Header */}
      <div style={{ padding: "16px 16px 0", borderBottom: "1px solid rgba(184,148,60,0.1)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
          <div style={{ fontSize: 36, lineHeight: 1, flexShrink: 0 }}>{country.flag}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: "#f0e8c8", lineHeight: 1.1, marginBottom: 2 }}>{country.name}</div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: "#b8943c", letterSpacing: "0.08em" }}>{country.capital} · {country.region}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: stabilityColor }} />
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, color: stabilityColor, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                {stabilityLabel}
              </span>
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, color: "rgba(184,148,60,0.35)", marginLeft: 4 }}>
                {country.stabilityIndex}/100
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: "transparent", border: "1px solid rgba(184,148,60,0.2)", color: "rgba(184,148,60,0.5)", borderRadius: 4, width: 24, height: 24, cursor: "pointer", fontSize: 12, flexShrink: 0 }}
          >✕</button>
        </div>

        {/* Quick stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 12 }}>
          {[
            { label: "Population", value: country.population },
            { label: "Currency", value: country.currency.split(" ")[0] },
            { label: "Since", value: country.independence?.split(",")[0] || "N/A" },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 3, padding: "6px 8px", textAlign: "center" }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 7, color: "rgba(184,148,60,0.4)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 2 }}>{label}</div>
              <div style={{ fontSize: 10, color: "#e8e4d8", fontWeight: 600 }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, marginBottom: -1 }}>
          {TABS.map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                flex: 1,
                padding: "7px 4px",
                background: "transparent",
                border: "none",
                borderBottom: activeTab === id ? "2px solid #b8943c" : "2px solid transparent",
                color: activeTab === id ? "#f0d878" : "rgba(184,148,60,0.4)",
                cursor: "pointer",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 8,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                transition: "all 0.15s",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <span style={{ fontSize: 12 }}>{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "14px 14px", display: "flex", flexDirection: "column", gap: 10 }}>

        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <>
            <InfoCard label="Government Type" value={country.governmentType} />
            <InfoCard label="Constitution" value={country.constitution || "N/A"} />
            <InfoCard label="Languages" value={country.languages.join(", ")} />
            <InfoCard label="GDP" value={country.gdp || "See World Bank"} />

            <div style={{ background: "rgba(184,148,60,0.04)", border: "1px solid rgba(184,148,60,0.12)", borderRadius: 4, padding: 12 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, color: "#b8943c", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 8, display: "flex", gap: 6, alignItems: "center" }}>
                <span>✦</span>
                <span>AI Current Situation</span>
                {loadingBriefing && <span style={{ color: "rgba(184,148,60,0.4)", animation: "pulse 1s infinite" }}>Generating…</span>}
              </div>
              <p style={{ fontSize: 11, color: "rgba(232,228,216,0.65)", lineHeight: 1.75, margin: 0 }}>{briefing}</p>
            </div>
          </>
        )}

        {/* LEADERS */}
        {activeTab === "leaders" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {country.leaders.map((leader) => (
              <LeaderRow key={leader.id} leader={leader} />
            ))}
            {country.leaders.length === 0 && (
              <EmptyState message="Leader data loading…" />
            )}
          </div>
        )}

        {/* HISTORY */}
        {activeTab === "history" && (
          <div style={{ position: "relative" }}>
            {/* Timeline line */}
            <div style={{ position: "absolute", left: 18, top: 0, bottom: 0, width: 1, background: "rgba(184,148,60,0.15)" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {country.historyHighlights.map((event, i) => (
                <div key={i} style={{ display: "flex", gap: 14, paddingBottom: 16, position: "relative" }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
                    background: `${HISTORY_COLORS[event.type]}20`,
                    border: `1.5px solid ${HISTORY_COLORS[event.type]}50`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, zIndex: 1,
                  }}>
                    {event.type === "founding" ? "🏛️" : event.type === "war" ? "⚔️" : event.type === "reform" ? "✊" : event.type === "crisis" ? "⚠️" : event.type === "election" ? "🗳️" : "⭐"}
                  </div>
                  <div style={{ flex: 1, paddingTop: 4 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 3 }}>
                      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 13, fontWeight: 700, color: "#f0e8c8" }}>{event.title}</div>
                      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: HISTORY_COLORS[event.type], marginLeft: 8, flexShrink: 0 }}>{event.year}</div>
                    </div>
                    <p style={{ fontSize: 10, color: "rgba(232,228,216,0.5)", lineHeight: 1.6, margin: 0 }}>{event.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NEWS */}
        {activeTab === "news" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {loadingNews ? (
              <div style={{ textAlign: "center", padding: 24, fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: "rgba(184,148,60,0.4)", letterSpacing: "0.1em" }}>
                Fetching latest news…
              </div>
            ) : news.length === 0 ? (
              <EmptyState message="No news available" />
            ) : news.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const InfoCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 3, padding: "8px 10px", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
    <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, color: "rgba(184,148,60,0.45)", textTransform: "uppercase", letterSpacing: "0.1em", flexShrink: 0 }}>{label}</span>
    <span style={{ fontSize: 10, color: "#e8e4d8", textAlign: "right" }}>{value}</span>
  </div>
);

const LeaderRow: React.FC<{ leader: Leader }> = ({ leader }) => (
  <div style={{ background: "rgba(14,18,32,0.9)", border: "1px solid rgba(184,148,60,0.12)", borderRadius: 4, padding: "10px 12px" }}>
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      <div style={{ width: 36, height: 36, borderRadius: "50%", background: leader.avatarBg, border: "1px solid rgba(184,148,60,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
        {leader.avatar}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 13, fontWeight: 700, color: "#f0e8c8", marginBottom: 1 }}>{leader.name}</div>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, color: "#b8943c", letterSpacing: "0.05em", marginBottom: 4 }}>{leader.title}</div>
        {leader.party && (
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 7, color: "rgba(184,148,60,0.4)", marginBottom: 4 }}>{leader.party} · {leader.term || "Current"}</div>
        )}
        {leader.bio && <p style={{ fontSize: 9, color: "rgba(232,228,216,0.45)", lineHeight: 1.6, margin: 0 }}>{leader.bio}</p>}
        {leader.issues.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginTop: 5 }}>
            {leader.issues.map(issue => (
              <span key={issue} style={{ fontSize: 8, padding: "1px 5px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 2, color: "rgba(232,228,216,0.45)" }}>{issue}</span>
            ))}
          </div>
        )}
        <FundingRow leader={leader} />
      </div>
    </div>
  </div>
);

const SENTIMENT_COLORS = { positive: "#16a34a", neutral: "#ca8a04", negative: "#dc2626" };

const NewsCard: React.FC<{ item: NewsItem }> = ({ item }) => {
  const sentimentColor = SENTIMENT_COLORS[item.sentiment || "neutral"];
  const timeAgo = new Date(item.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
      <div style={{ background: "rgba(14,18,32,0.9)", border: "1px solid rgba(184,148,60,0.1)", borderRadius: 4, padding: "10px 12px", borderLeft: `2px solid ${sentimentColor}`, cursor: "pointer", transition: "border-color 0.2s" }}>
        <div style={{ fontSize: 11, color: "#e8e4d8", lineHeight: 1.45, marginBottom: 5, fontWeight: 500 }}>{item.title}</div>
        {item.summary && <p style={{ fontSize: 9, color: "rgba(232,228,216,0.45)", lineHeight: 1.5, margin: "0 0 6px" }}>{item.summary}</p>}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 8, color: "#b8943c" }}>{item.source}</span>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 7, color: "rgba(184,148,60,0.35)" }}>{timeAgo}</span>
        </div>
      </div>
    </a>
  );
};

const EmptyState: React.FC<{ message: string }> = ({ message }) => (
  <div style={{ textAlign: "center", padding: 24, fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: "rgba(184,148,60,0.3)", letterSpacing: "0.1em" }}>{message}</div>
);
