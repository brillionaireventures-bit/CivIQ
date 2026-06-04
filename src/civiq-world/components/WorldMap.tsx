import React, { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Loader2 } from "lucide-react";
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
}

export const WorldMap: React.FC<WorldMapProps> = ({
  countries,
  selectedCode,
  onSelectCountry,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Record<string, mapboxgl.Marker>>({});
  const prefetchedRef = useRef<Set<string>>(new Set());
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

    return () => {
      Object.values(markersRef.current).forEach((m) => m.remove());
      markersRef.current = {};
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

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

  const mapStyles: React.CSSProperties = {
    width: "100%",
    flex: 1,
    minHeight: 320,
    background: "#07090f",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  if (error) {
    return (
      <div style={mapStyles}>
        <p style={{ color: "rgba(184,148,60,0.7)", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.08em" }}>
          {error}
        </p>
      </div>
    );
  }

  if (!token) {
    return (
      <div style={mapStyles}>
        <Loader2
          className="animate-spin"
          style={{ width: 20, height: 20, color: "rgba(184,148,60,0.6)" }}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", flex: 1, minHeight: 320, background: "#07090f" }}
    />
  );
};
