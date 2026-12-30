import type * as GeoJSON from "geojson";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type mapboxgl from "mapbox-gl";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { WorldMap } from "./WorldMap";
import { COUNTRY_DATA } from "../data/countries";
import { fetchLocalData, prefetchWorldLeaders, type LocalLeadersResult } from "../lib/api";
import { PanelManagerProvider, usePanels } from "@/components/world/PanelManager";
import { CountryPanelOverlay } from "@/components/world/CountryPanelOverlay";
import { RepIQCard } from "@/components/world/RepIQCard";
import { ZipDrillBar } from "@/components/world/ZipDrillBar";
import { LocalRepsPanel } from "@/components/world/LocalRepsPanel";
import { RepIQModal, type RepIQRep } from "@/components/RepIQModal";
import { useIsMobile } from "@/hooks/use-mobile";
import { useFeedView } from "@/lib/feedSpot";
import { smartFetch } from "@/lib/smartFetch";
import { TTL } from "@/lib/ttl";
import { supabase } from "@/integrations/supabase/client";
import type { Leader } from "@/civiq-world/types";

const BORDER = "#1E2D45";
const ACCENT = "#1D6FE8";
const GOLD = "#F0D878";
const MUTED = "#8899BB";
const TEXT = "#F9FAFB";
const GLASS = "rgba(17,24,39,0.85)";

const SOURCE_ID = "district-highlight";
const FILL_LAYER = "district-highlight-fill";
const LINE_LAYER = "district-highlight-line";

async function fetchDistrictBoundary(state: string, district: string) {
  return smartFetch(
    `district-boundary:${state}-${district}`,
    async () => {
      const { data, error } = await supabase.functions.invoke("district-boundary", {
        body: { state, district },
      });
      if (error) throw error;
      return (data?.feature ?? null) as GeoJSON.Feature | null;
    },
    TTL.CENSUS_DEMOGRAPHICS,
  );
}

const WorldViewInner: React.FC = () => {
  const { country, rep, anyOpen, openCountry, closeCountry } = usePanels();
  const [params, setParams] = useSearchParams();
  const zipParam = params.get("zip");
  const [search, setSearch] = useState("");
  const [showQuick, setShowQuick] = useState(false);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const mapReadyRef = useRef(false);
  const pulseMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const isMobile = useIsMobile();

  const [zipData, setZipData] = useState<LocalLeadersResult | null>(null);
  const [zipLoading, setZipLoading] = useState(false);
  const [zipRepOpen, setZipRepOpen] = useState(false);
  const [activeLeader, setActiveLeader] = useState<Leader | null>(null);

  const handleMapReady = useCallback((m: mapboxgl.Map) => {
    mapRef.current = m;
    mapReadyRef.current = true;
    // trigger a rerender to run choreography effect
    setZipData((d) => d);
  }, []);

  const clearHighlight = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    try {
      if (map.getLayer(FILL_LAYER)) map.removeLayer(FILL_LAYER);
      if (map.getLayer(LINE_LAYER)) map.removeLayer(LINE_LAYER);
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
    } catch { /* noop */ }
  }, []);

  const highlightDistrict = useCallback((feature: GeoJSON.Feature) => {
    const map = mapRef.current;
    if (!map) return;
    clearHighlight();
    try {
      map.addSource(SOURCE_ID, { type: "geojson", data: feature });
      map.addLayer({
        id: FILL_LAYER, type: "fill", source: SOURCE_ID,
        paint: { "fill-color": ACCENT, "fill-opacity": 0.12 },
      });
      map.addLayer({
        id: LINE_LAYER, type: "line", source: SOURCE_ID,
        paint: { "line-color": GOLD, "line-width": 1.5 },
      });
    } catch (e) {
      console.warn("[WorldView] highlight failed", e);
    }
  }, [clearHighlight]);

  const dropPulseMarker = useCallback(async (lng: number, lat: number) => {
    const map = mapRef.current;
    if (!map) return;
    const mapboxgl = (await import("mapbox-gl")).default;
    pulseMarkerRef.current?.remove();
    const el = document.createElement("div");
    el.style.cssText = `
      width: 16px; height: 16px; border-radius: 50%;
      background: ${GOLD}; border: 2px solid rgba(255,255,255,0.9);
      box-shadow: 0 0 0 0 ${GOLD}88;
      animation: cvqPulse 1.6s ease-out infinite;
    `;
    // Inject keyframes once
    if (!document.getElementById("cvq-pulse-style")) {
      const s = document.createElement("style");
      s.id = "cvq-pulse-style";
      s.textContent = `@keyframes cvqPulse { 0%{box-shadow:0 0 0 0 ${GOLD}88;} 70%{box-shadow:0 0 0 18px ${GOLD}00;} 100%{box-shadow:0 0 0 0 ${GOLD}00;} }`;
      document.head.appendChild(s);
    }
    pulseMarkerRef.current = new mapboxgl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
  }, []);

  const clearPulseMarker = useCallback(() => {
    pulseMarkerRef.current?.remove();
    pulseMarkerRef.current = null;
  }, []);

  // Load ZIP data when ?zip= present
  useEffect(() => {
    if (!zipParam) { setZipData(null); return; }
    if (!/^\d{5}$/.test(zipParam)) {
      toast.error("Couldn't find that ZIP");
      setParams({}, { replace: true });
      return;
    }
    let cancelled = false;
    setZipLoading(true);
    fetchLocalData(zipParam).then((d) => {
      if (cancelled) return;
      if (!d.geo?.lat || !d.geo?.lng) {
        toast.error("Couldn't find that ZIP");
        setParams({}, { replace: true });
        setZipLoading(false);
        return;
      }
      setZipData(d);
      setZipRepOpen(true);
      setZipLoading(false);
    }).catch(() => {
      if (cancelled) return;
      toast.error("Couldn't find that ZIP");
      setZipLoading(false);
    });
    return () => { cancelled = true; };
  }, [zipParam, setParams]);

  // Choreograph flight + highlight once map + data ready
  useEffect(() => {
    if (!zipData?.geo || !mapReadyRef.current) return;
    const map = mapRef.current;
    if (!map) return;
    const { lat, lng, state, congressional_district } = zipData.geo;

    map.flyTo({ center: [lng, lat], zoom: 4, duration: 1600 });
    const onArrive = () => {
      map.flyTo({ center: [lng, lat], zoom: isMobile ? 7 : 7.5, duration: 1800, curve: 1.4 });
      void dropPulseMarker(lng, lat);
    };
    map.once("moveend", onArrive);

    if (state && congressional_district) {
      fetchDistrictBoundary(state, congressional_district).then((feature) => {
        if (feature) highlightDistrict(feature);
      }).catch(() => { /* silent */ });
    }

    return () => { map.off("moveend", onArrive); };
  }, [zipData, isMobile, highlightDistrict, dropPulseMarker]);

  const closeZipPanel = useCallback(() => {
    setZipRepOpen(false);
    setZipData(null);
    clearHighlight();
    clearPulseMarker();
    setParams({}, { replace: true });
    const map = mapRef.current;
    if (map) map.flyTo({ center: [-98, 39], zoom: 3, duration: 1400 });
  }, [clearHighlight, clearPulseMarker, setParams]);

  const handleSelect = useCallback((code: string) => {
    const c = COUNTRY_DATA[code];
    if (!c) return;
    openCountry(c);
    const map = mapRef.current;
    if (map) map.flyTo({ center: [c.lng, c.lat], zoom: 3.2, duration: 1400 });
  }, [openCountry]);

  // Remembered so a refresh while reading a story reopens the same country.
  const [savedCountry, saveCountry] = useFeedView("world-country", "", ["", ...Object.keys(COUNTRY_DATA)]);
  useEffect(() => {
    if (savedCountry) openCountry(COUNTRY_DATA[savedCountry]);
    // Only when the screen first loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const countryCode = country?.code ?? "";
  const countrySeen = useRef(false);
  useEffect(() => {
    if (countryCode) countrySeen.current = true;
    if (countrySeen.current) saveCountry(countryCode);
  }, [countryCode, saveCountry]);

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

  const activeRepIQ: RepIQRep | null = activeLeader ? {
    name: activeLeader.name,
    photo: activeLeader.photoUrl ?? null,
    party: activeLeader.party ?? null,
    state: activeLeader.state ?? null,
    district: activeLeader.district ?? null,
    chamber: (activeLeader.title ?? "").toLowerCase().includes("senat") ? "Senate"
      : (activeLeader.title ?? "").toLowerCase().includes("repres") || (activeLeader.title ?? "").toLowerCase().includes("house") ? "House"
      : null,
    officeName: activeLeader.title,
    bioguideId: null,
  } : null;

  const paused = anyOpen || zipRepOpen || zipLoading;

  return (
    <div style={{ position: "relative", width: "100%", height: "100vh", overflow: "hidden", background: "#0A0E1A" }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <WorldMap
          countries={COUNTRY_DATA}
          selectedCode={country?.code ?? null}
          onSelectCountry={handleSelect}
          paused={paused}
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

      {/* Locating chip */}
      {zipLoading && (
        <div style={{
          position: "absolute", top: 66, left: "50%", transform: "translateX(-50%)",
          zIndex: 25, background: GLASS, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
          border: `1px solid ${BORDER}`, borderRadius: 999, padding: "6px 14px",
          fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: ACCENT,
        }}>
          Locating your district…
        </div>
      )}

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

      <ZipDrillBar isMobile={isMobile} />

      {country && (
        <CountryPanelOverlay country={country} onClose={closeCountry} isMobile={isMobile} />
      )}

      {rep && <RepIQCard rep={rep} isMobile={isMobile} />}

      {zipRepOpen && zipData && (
        <LocalRepsPanel
          leaders={zipData.leaders}
          state={zipData.geo?.state}
          district={zipData.geo?.congressional_district}
          onClose={closeZipPanel}
          onLeaderClick={setActiveLeader}
          isMobile={isMobile}
        />
      )}

      <RepIQModal open={!!activeLeader} rep={activeRepIQ} onClose={() => setActiveLeader(null)} />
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
