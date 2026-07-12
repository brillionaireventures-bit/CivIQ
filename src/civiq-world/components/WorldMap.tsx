import React, { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { CountryProfile } from "../types";
import { getStabilityColor } from "../data/countries";
import { supabase } from "@/integrations/supabase/client";
import { prefetchCountry } from "../lib/api";

interface WorldMapProps {
  countries: Record<string, CountryProfile>;
  selectedCode: string | null;
  onSelectCountry: (code: string) => void;
  hoveredCode?: string | null;
  searchQuery?: string;
  paused?: boolean;
  onMapReady?: (map: mapboxgl.Map) => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  countries,
  selectedCode,
  onSelectCountry,
  paused = false,
  onMapReady,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Record<string, mapboxgl.Marker>>({});
  const prefetchedRef = useRef<Set<string>>(new Set());
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pausedRef = useRef(paused);
  const userInteractingRef = useRef(false);
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  // Fetch token from edge function once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("mapbox-token");
        if (cancelled) return;
        if (error || !data?.token) {
          setError("Map unavailable");
          return;
        }
        setToken(data.token as string);
      } catch {
        if (!cancelled) setError("Map unavailable");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Initialize map once token arrives
  useEffect(() => {
    if (!token || !containerRef.current || mapRef.current) return;
    if (token.startsWith("sk.")) {
      setError("Map unavailable: public token required");
      return;
    }
    try {
      mapboxgl.accessToken = token;
      const map = new mapboxgl.Map({
        container: containerRef.current,
        style: "mapbox://styles/mapbox/dark-v11",
        projection: "globe" as never,
        center: [0, 20],
        zoom: 1.3,
        attributionControl: false,
      });
      mapRef.current = map;

      map.on("style.load", () => {
        map.setFog({
          color: "rgb(10, 14, 26)",
          "high-color": "rgb(20, 25, 40)",
          "horizon-blend": 0.05,
          "space-color": "rgb(7, 9, 15)",
          "star-intensity": 0.6,
        } as never);
      });

      // Build a marker per country with stability-colored dot
      Object.values(countries).forEach((c) => {
        const el = document.createElement("div");
        el.style.cssText = `
          width: 14px; height: 14px; border-radius: 50%;
          background: ${getStabilityColor(c.stabilityIndex)};
          border: 2px solid rgba(240,216,120,0.85);
          cursor: pointer;
          box-shadow: 0 0 12px ${getStabilityColor(c.stabilityIndex)}55;
          transition: transform 0.15s ease;
        `;
        el.title = c.name;
        el.addEventListener("mouseenter", () => {
          el.style.transform = "scale(1.4)";
          if (!prefetchedRef.current.has(c.code)) {
            prefetchedRef.current.add(c.code);
            void prefetchCountry(c);
          }
        });
        el.addEventListener("mouseleave", () => {
          el.style.transform = "scale(1)";
        });
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          onSelectCountry(c.code);
        });
        const marker = new mapboxgl.Marker({ element: el }).setLngLat([c.lng, c.lat]).addTo(map);
        markersRef.current[c.code] = marker;
      });

      // Idle auto-rotation
      const spin = () => {
        if (pausedRef.current || userInteractingRef.current) return;
        if (map.getZoom() > 3) return;
        const center = map.getCenter();
        center.lng -= 8;
        map.easeTo({ center, duration: 6000, easing: (n) => n });
      };
      map.on("moveend", spin);
      const markInteracting = () => { userInteractingRef.current = true; };
      const clearInteracting = () => {
        userInteractingRef.current = false;
        setTimeout(() => { if (!pausedRef.current) spin(); }, 3000);
      };
      map.on("mousedown", markInteracting);
      map.on("touchstart", markInteracting);
      map.on("wheel", markInteracting);
      map.on("mouseup", clearInteracting);
      map.on("touchend", clearInteracting);
      // kick off
      map.once("load", () => { spin(); onMapReady?.(map); });

      return () => {
        Object.values(markersRef.current).forEach((m) => m.remove());
        markersRef.current = {};
        map.remove();
        mapRef.current = null;
      };
    } catch (e) {
      setError("Map unavailable");
      console.error("[WorldMap] init failed", e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Resume spin when unpaused
  useEffect(() => {
    if (paused) return;
    const map = mapRef.current;
    if (!map) return;
    const t = setTimeout(() => {
      if (!pausedRef.current && !userInteractingRef.current) {
        const center = map.getCenter();
        center.lng -= 8;
        map.easeTo({ center, duration: 6000, easing: (n) => n });
      }
    }, 500);
    return () => clearTimeout(t);
  }, [paused]);

  // Highlight + fly to selected country
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedCode) return;
    const c = countries[selectedCode];
    if (!c) return;
    map.flyTo({ center: [c.lng, c.lat], zoom: 3.5, duration: 1200 });
    // Visual ring on selected marker
    Object.entries(markersRef.current).forEach(([code, marker]) => {
      const el = marker.getElement();
      if (code === selectedCode) {
        el.style.boxShadow = `0 0 0 6px rgba(240,216,120,0.35), 0 0 18px ${getStabilityColor(c.stabilityIndex)}`;
      } else {
        el.style.boxShadow = `0 0 12px ${getStabilityColor(countries[code]?.stabilityIndex)}55`;
      }
    });
  }, [selectedCode, countries]);

  if (error) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#07090f", color: "rgba(184,148,60,0.6)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.1em" }}>
        {error}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100%", background: "#07090f" }}
    />
  );
};
