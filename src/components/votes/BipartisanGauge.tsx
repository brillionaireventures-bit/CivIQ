import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

interface Props {
  value: number; // 0-100
  bioguideId?: string | null;
  caption?: string;
}

/**
 * Animated SVG arc gauge for the bipartisan score.
 * Gold under 50, blue 50+. Subscribes to votes_live to re-animate
 * when new votes for this rep arrive.
 */
export const BipartisanGauge = ({ value, bioguideId, caption }: Props) => {
  const [target, setTarget] = useState(value);
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    setTarget(value);
  }, [value]);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(target), 60);
    return () => clearTimeout(t);
  }, [target]);

  // Live update: nudge the score when a new vote lands for this rep.
  useEffect(() => {
    if (!bioguideId) return;
    let ch: RealtimeChannel | null = null;
    ch = supabase
      .channel(`gauge-${bioguideId}-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "votes_live",
          filter: `bioguide_id=eq.${bioguideId}`,
        },
        () => {
          // Re-trigger the entrance animation by resetting then snapping.
          setAnimated(0);
          setTimeout(() => setAnimated(target), 50);
        },
      )
      .subscribe();
    return () => {
      if (ch) supabase.removeChannel(ch);
    };
  }, [bioguideId, target]);

  const radius = 56;
  const cx = 70;
  const cy = 70;
  const circumference = Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, animated));
  const dash = (circumference * clamped) / 100;
  const stroke = value < 50 ? "hsl(var(--accent))" : "hsl(var(--secondary))";
  const path = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;

  return (
    <div className="rounded-xl bg-muted/50 p-3">
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Bipartisan score
        </span>
        <span className="font-display text-sm font-bold text-muted-foreground">
          {value < 50 ? "Mostly party-line" : "Reaches across the aisle"}
        </span>
      </div>
      <div className="relative mx-auto mt-2 h-[78px] w-[140px]">
        <svg viewBox="0 0 140 80" className="absolute inset-0 h-full w-full">
          <path
            d={path}
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d={path}
            fill="none"
            stroke={stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - dash}
            style={{
              transition:
                "stroke-dashoffset 800ms cubic-bezier(0.16,1,0.3,1), stroke 400ms ease",
            }}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 pb-0.5 text-center">
          <p className="font-display text-2xl font-bold leading-none">{value}</p>
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">/ 100</p>
        </div>
      </div>
      {caption && (
        <p className="mt-1 text-center text-[11px] text-muted-foreground">{caption}</p>
      )}
    </div>
  );
};
