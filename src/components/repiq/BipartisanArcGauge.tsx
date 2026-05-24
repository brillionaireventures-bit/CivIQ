import { useEffect, useState } from "react";
import { partyHex } from "@/data/civiq";

interface Props {
  /** 0–100 */
  value: number | null;
  loading?: boolean;
}

/**
 * Animated SVG semicircle gauge with a sweeping needle.
 * <50 gold, ≥50 blue. No new colors — reuses partyHex from civiq.
 */
export const BipartisanArcGauge = ({ value, loading }: Props) => {
  const [display, setDisplay] = useState(0);
  const target = Math.max(0, Math.min(100, value ?? 0));

  useEffect(() => {
    if (value == null) return;
    const start = performance.now();
    const from = display;
    const dur = 800;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(from + (target - from) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const cx = 100;
  const cy = 90;
  const r = 70;
  // Needle angle: 0 → -90deg (left), 100 → 90deg (right)
  const angle = (display / 100) * 180 - 90;
  const rad = (angle * Math.PI) / 180;
  const nx = cx + Math.sin(rad) * (r - 10);
  const ny = cy - Math.cos(rad) * (r - 10);
  const color = display < 50 ? partyHex.I : partyHex.D;

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        Bipartisan score
      </p>
      <div className="relative mt-1">
        <svg viewBox="0 0 200 110" className="w-full">
          {/* Track */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            stroke="hsl(var(--muted))"
            strokeWidth={12}
            fill="none"
            strokeLinecap="round"
          />
          {/* Progress */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            stroke={color}
            strokeWidth={12}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={Math.PI * r}
            strokeDashoffset={Math.PI * r * (1 - display / 100)}
            style={{ transition: "stroke-dashoffset 200ms linear" }}
          />
          {/* Needle */}
          <line
            x1={cx}
            y1={cy}
            x2={nx}
            y2={ny}
            stroke="hsl(var(--foreground))"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r={5} fill="hsl(var(--foreground))" />
        </svg>
        <div className="absolute inset-x-0 bottom-1 text-center">
          {loading && value == null ? (
            <span className="text-xs text-muted-foreground">Loading…</span>
          ) : (
            <span className="font-display text-2xl font-bold tabular-nums" style={{ color }}>
              {Math.round(display)}
            </span>
          )}
        </div>
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
        <span>Party-line</span>
        <span>Bipartisan</span>
      </div>
    </div>
  );
};
