import React, { useEffect, useRef, useState } from "react";
import type { CountryProfile, NewsItem } from "@/civiq-world/types";
import { fetchCountryNews, generateCountryBriefing } from "@/civiq-world/lib/api";
import { CountryLeadersPanel } from "./CountryLeadersPanel";
import { usePanels } from "./PanelManager";
import { NewsLink } from "@/components/news/NewsLink";
import { useFeedScroll, useFeedView } from "@/lib/feedSpot";

const SURFACE_RGBA = "rgba(17,24,39,0.92)";
const BORDER = "#1E2D45";
const ACCENT = "#1D6FE8";
const MUTED = "#8899BB";
const TEXT = "#F9FAFB";

type Tab = "news" | "briefing" | "leaders";
const TABS: { id: Tab; label: string }[] = [
  { id: "news", label: "News" },
  { id: "briefing", label: "Briefing" },
  { id: "leaders", label: "Leaders" },
];

interface Props {
  country: CountryProfile;
  onClose: () => void;
  isMobile?: boolean;
}

export const CountryPanelOverlay: React.FC<Props> = ({ country, onClose, isMobile }) => {
  const [tab, setTab] = useFeedView<Tab>("country-tab", "leaders", TABS.map((t) => t.id));
  const scrollRef = useRef<HTMLDivElement>(null);
  useFeedScroll("country", scrollRef);
  const shownCountry = useRef(country.code);
  const [news, setNews] = useState<NewsItem[] | null>(null);
  const [briefing, setBriefing] = useState<string | null>(null);
  const [loadingNews, setLoadingNews] = useState(false);
  const [loadingBriefing, setLoadingBriefing] = useState(false);
  const { openRep, toggleZip } = usePanels();

  useEffect(() => {
    if (shownCountry.current === country.code) return;
    shownCountry.current = country.code;
    setNews(null);
    setBriefing(null);
    setTab("leaders");
  }, [country.code, setTab]);

  useEffect(() => {
    if (tab === "news" && news === null) {
      setLoadingNews(true);
      fetchCountryNews(country).then((items) => {
        setNews(items);
        setLoadingNews(false);
      });
    }
    if (tab === "briefing" && briefing === null) {
      setLoadingBriefing(true);
      generateCountryBriefing(country).then((text) => {
        setBriefing(text);
        setLoadingBriefing(false);
      });
    }
  }, [tab, country, news, briefing]);

  const containerStyle: React.CSSProperties = isMobile
    ? {
        position: "absolute",
        left: 0, right: 0, bottom: 0,
        height: "60vh",
        background: SURFACE_RGBA,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderTop: `1px solid ${BORDER}`,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        display: "flex",
        flexDirection: "column",
        zIndex: 30,
        boxShadow: "0 -20px 60px rgba(0,0,0,0.5)",
        animation: "cvqPanelUp 0.28s ease-out",
      }
    : {
        position: "absolute",
        top: 0, right: 0, bottom: 0,
        width: 400,
        background: SURFACE_RGBA,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderLeft: `1px solid ${BORDER}`,
        display: "flex",
        flexDirection: "column",
        zIndex: 30,
        boxShadow: "-20px 0 60px rgba(0,0,0,0.5)",
        animation: "cvqPanelIn 0.28s ease-out",
      };

  return (
    <div style={containerStyle}>
      <style>{`
        @keyframes cvqPanelIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes cvqPanelUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>

      {isMobile && (
        <div style={{ display: "flex", justifyContent: "center", padding: "8px 0 4px" }}>
          <div style={{ width: 40, height: 4, borderRadius: 2, background: BORDER }} />
        </div>
      )}

      {/* Header */}
      <div style={{ padding: "18px 18px 12px", borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <div style={{ fontSize: 34, lineHeight: 1 }}>{country.flag}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 900, color: TEXT, lineHeight: 1.1 }}>
              {country.name}
            </div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: MUTED, marginTop: 2 }}>
              {country.capital} · {country.region}
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close country panel"
            style={{ background: "transparent", border: `1px solid ${BORDER}`, color: MUTED, borderRadius: 6, width: 28, height: 28, cursor: "pointer", fontSize: 14 }}
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, marginTop: 14, marginBottom: -1 }}>
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                flex: 1,
                padding: "8px 6px",
                background: "transparent",
                border: "none",
                borderBottom: tab === id ? `2px solid ${ACCENT}` : "2px solid transparent",
                color: tab === id ? ACCENT : MUTED,
                cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.02em",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div ref={scrollRef} data-feed-scroll="country" style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        {tab === "leaders" && (
          country.code === "US" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: MUTED, margin: 0 }}>
                For the United States we use real vote-tracked data. Enter your zip in the bar below to see your exact representatives.
              </p>
              <button
                onClick={() => toggleZip(true)}
                style={{
                  padding: "10px 14px",
                  background: `${ACCENT}18`,
                  border: `1px solid ${ACCENT}55`,
                  borderRadius: 8,
                  color: ACCENT,
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  alignSelf: "flex-start",
                }}
              >
                Open Zip Lookup ↓
              </button>
            </div>
          ) : (
            <CountryLeadersPanel
              country={country}
              onLeaderClick={(l) => openRep({ kind: "world", leader: l, country })}
            />
          )
        )}

        {tab === "briefing" && (
          <div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: ACCENT, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 10, display: "flex", gap: 8, alignItems: "center" }}>
              <span>✦ AI Current Situation</span>
              {loadingBriefing && <span style={{ color: MUTED, textTransform: "none", letterSpacing: 0 }}>Generating…</span>}
            </div>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#CBD5E1", lineHeight: 1.7, margin: 0 }}>
              {briefing ?? country.currentSituation}
            </p>
          </div>
        )}

        {tab === "news" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {loadingNews ? (
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: MUTED, textAlign: "center", padding: 32 }}>
                Fetching latest news…
              </div>
            ) : news && news.length > 0 ? (
              news.map((item) => (
                <NewsLink key={item.id} id={item.id} url={item.url} source={item.source} style={{ textDecoration: "none" }}>
                  <div style={{ background: "rgba(15,20,32,0.85)", border: `1px solid ${BORDER}`, borderRadius: 8, padding: 12, borderLeft: `3px solid ${ACCENT}` }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 14, fontWeight: 700, color: TEXT, lineHeight: 1.35, marginBottom: 6 }}>
                      {item.title}
                    </div>
                    {item.summary && (
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#CBD5E1", lineHeight: 1.5, margin: "0 0 8px" }}>
                        {item.summary}
                      </p>
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: MUTED }}>
                      <span>{item.source}</span>
                      <span>{new Date(item.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                    </div>
                  </div>
                </NewsLink>
              ))
            ) : (
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: MUTED, textAlign: "center", padding: 32 }}>
                No news available.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
