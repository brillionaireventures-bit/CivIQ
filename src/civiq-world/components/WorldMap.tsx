import React, { useState, useRef } from "react";
import { CountryProfile } from "../types";
import { getStabilityColor } from "../data/countries";

interface WorldMapProps {
  countries: Record<string, CountryProfile>;
  selectedCode: string | null;
  onSelectCountry: (code: string) => void;
  searchQuery?: string;
}

// Simplified world map using country dot-positions
// In production, replace SVG paths with a full TopoJSON world map via D3
const COUNTRY_DOTS: { code: string; x: number; y: number; size: number }[] = [
  { code: "US",  x: 185, y: 175, size: 14 },
  { code: "GB",  x: 380, y: 128, size: 8  },
  { code: "DE",  x: 400, y: 133, size: 8  },
  { code: "RU",  x: 490, y: 110, size: 18 },
  { code: "UA",  x: 430, y: 138, size: 7  },
  { code: "CN",  x: 545, y: 175, size: 16 },
  { code: "IN",  x: 510, y: 205, size: 14 },
  { code: "BR",  x: 245, y: 270, size: 14 },
];

export const WorldMap: React.FC<WorldMapProps> = ({
  countries, selectedCode, onSelectCountry, searchQuery
}) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  return (
    <div
      style={{
        width: "100%",
        flex: 1,
        background: "linear-gradient(180deg, #050810 0%, #07090f 100%)",
        position: "relative",
        overflow: "hidden",
        minHeight: 320,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Grid overlay */}
      <svg
        style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.07 }}
        width="100%" height="100%"
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#b8943c" strokeWidth="0.5"/>
          </pattern>
          <pattern id="meridians" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#b8943c" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"/>
        <rect width="100%" height="100%" fill="url(#meridians)" opacity="0.5"/>
      </svg>

      {/* Horizontal latitude lines */}
      <svg style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.06 }} width="100%" height="100%">
        {[20, 35, 50, 65].map(pct => (
          <line key={pct} x1="0" y1={`${pct}%`} x2="100%" y2={`${pct}%`} stroke="#b8943c" strokeWidth="0.8"/>
        ))}
        <ellipse cx="50%" cy="50%" rx="48%" ry="44%" fill="none" stroke="#b8943c" strokeWidth="0.5" opacity="0.5"/>
      </svg>

      {/* Main interactive map SVG */}
      <svg
        ref={svgRef}
        viewBox="0 0 720 380"
        style={{ width: "100%", height: "100%", cursor: "crosshair" }}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Ocean base */}
        <rect x="0" y="0" width="720" height="380" fill="rgba(5,10,25,0.95)" rx="4"/>

        {/* Stylized continent outlines (simplified) */}
        {/* North America */}
        <path d="M120,80 L280,60 L310,100 L300,180 L280,220 L240,240 L200,230 L170,200 L140,160 L110,130 Z"
          fill="rgba(20,28,50,0.9)" stroke="rgba(60,80,120,0.4)" strokeWidth="1"/>
        {/* South America */}
        <path d="M210,245 L280,235 L300,260 L295,320 L260,355 L220,340 L200,300 L205,265 Z"
          fill="rgba(20,28,50,0.9)" stroke="rgba(60,80,120,0.4)" strokeWidth="1"/>
        {/* Europe */}
        <path d="M350,80 L440,75 L455,95 L450,130 L430,145 L400,148 L370,140 L355,120 L345,100 Z"
          fill="rgba(20,28,50,0.9)" stroke="rgba(60,80,120,0.4)" strokeWidth="1"/>
        {/* Africa */}
        <path d="M360,160 L430,155 L445,175 L440,250 L410,300 L370,295 L345,250 L345,190 Z"
          fill="rgba(20,28,50,0.9)" stroke="rgba(60,80,120,0.4)" strokeWidth="1"/>
        {/* Russia/Asia */}
        <path d="M440,65 L650,55 L670,90 L660,140 L600,160 L540,165 L490,150 L450,130 L440,95 Z"
          fill="rgba(20,28,50,0.9)" stroke="rgba(60,80,120,0.4)" strokeWidth="1"/>
        {/* South/SE Asia */}
        <path d="M490,160 L600,155 L620,190 L610,230 L570,240 L520,225 L490,195 Z"
          fill="rgba(20,28,50,0.9)" stroke="rgba(60,80,120,0.4)" strokeWidth="1"/>
        {/* Australia */}
        <path d="M580,270 L650,265 L665,290 L660,330 L625,340 L590,325 L575,300 Z"
          fill="rgba(20,28,50,0.9)" stroke="rgba(60,80,120,0.4)" strokeWidth="1"/>

        {/* Country markers */}
        {COUNTRY_DOTS.map(({ code, x, y, size }) => {
          const country = countries[code];
          if (!country) return null;
          const isSelected = selectedCode === code;
          const isHovered = hovered === code;
          const color = getStabilityColor(country.stabilityIndex);
          const matchesSearch = searchQuery
            ? country.name.toLowerCase().includes(searchQuery.toLowerCase())
            : true;

          return (
            <g key={code} style={{ cursor: "pointer" }}>
              {/* Pulse ring for selected */}
              {isSelected && (
                <>
                  <circle cx={x} cy={y} r={size + 8} fill="none" stroke={color} strokeWidth="1" opacity="0.3">
                    <animate attributeName="r" values={`${size+6};${size+14};${size+6}`} dur="2s" repeatCount="indefinite"/>
                    <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite"/>
                  </circle>
                  <circle cx={x} cy={y} r={size + 4} fill="none" stroke={color} strokeWidth="1.5" opacity="0.5"/>
                </>
              )}

              {/* Glow for hovered */}
              {isHovered && !isSelected && (
                <circle cx={x} cy={y} r={size + 5} fill={color} opacity="0.15"/>
              )}

              {/* Main dot */}
              <circle
                cx={x} cy={y}
                r={isSelected ? size + 2 : isHovered ? size + 1 : size}
                fill={isSelected ? color : isHovered ? color : "rgba(184,148,60,0.7)"}
                stroke={isSelected ? "white" : isHovered ? color : "rgba(184,148,60,0.3)"}
                strokeWidth={isSelected ? 2 : 1}
                opacity={matchesSearch ? 1 : 0.2}
                onClick={() => onSelectCountry(code)}
                onMouseEnter={() => setHovered(code)}
                onMouseLeave={() => setHovered(null)}
                style={{ transition: "all 0.2s" }}
              />

              {/* Flag emoji */}
              <text
                x={x} y={y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={isSelected ? size - 2 : size - 3}
                style={{ pointerEvents: "none", userSelect: "none" }}
              >
                {country.flag}
              </text>

              {/* Country name tooltip */}
              {(isHovered || isSelected) && (
                <g>
                  <rect
                    x={x - 35} y={y - size - 22}
                    width={70} height={16}
                    rx={3}
                    fill="rgba(7,9,15,0.95)"
                    stroke="rgba(184,148,60,0.3)"
                    strokeWidth="0.5"
                  />
                  <text
                    x={x} y={y - size - 13}
                    textAnchor="middle"
                    fill="#f0d878"
                    fontSize="8"
                    fontFamily="IBM Plex Mono, monospace"
                    style={{ pointerEvents: "none", userSelect: "none" }}
                  >
                    {country.name}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Legend */}
        <g transform="translate(16, 340)">
          {[
            { color: "#16a34a", label: "Stable" },
            { color: "#ca8a04", label: "Moderate" },
            { color: "#ea580c", label: "Tense" },
            { color: "#dc2626", label: "Volatile" },
          ].map(({ color, label }, i) => (
            <g key={label} transform={`translate(${i * 78}, 0)`}>
              <circle cx={6} cy={6} r={4} fill={color} opacity={0.8}/>
              <text x={14} y={10} fill="rgba(232,228,216,0.45)" fontSize="7" fontFamily="IBM Plex Mono, monospace">{label}</text>
            </g>
          ))}
        </g>

        {/* Tap hint */}
        <text x="360" y="370" textAnchor="middle" fill="rgba(184,148,60,0.25)" fontSize="7" fontFamily="IBM Plex Mono, monospace">
          TAP ANY COUNTRY TO EXPLORE
        </text>
      </svg>
    </div>
  );
};
