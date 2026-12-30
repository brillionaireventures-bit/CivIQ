import { useEffect, useRef, useState } from "react";
import { NewsLink } from "@/components/news/NewsLink";

export interface TickerItem {
  id: string;
  source: string;
  sourceIcon: string;
  title: string;
  url: string;
  publishedAt: string;
}

function timeAgo(iso: string): string {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function TickerRow({ items }: { items: TickerItem[] }) {
  return (
    <>
      {items.map((item) => (
        <NewsLink
          key={item.id}
          id={item.id}
          url={item.url}
          source={item.source}
          className="inline-flex shrink-0 items-center gap-2 px-4 text-[14px] transition hover:opacity-80"
          style={{ color: "#E5E7EB", fontFamily: "'DM Sans', sans-serif" }}
        >
          <span aria-hidden className="text-[12px]">{item.sourceIcon}</span>
          <span className="whitespace-nowrap">{item.title}</span>
          <span className="whitespace-nowrap text-[11px]" style={{ color: "#6B7280" }}>
            {item.source} · {timeAgo(item.publishedAt)}
          </span>
          <span className="mx-2 text-[11px]" style={{ color: "#374151" }}>|</span>
        </NewsLink>
      ))}
    </>
  );
}

export const LiveNewsTicker = ({ items }: { items: TickerItem[] }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [duration, setDuration] = useState(40);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || !items.length) return;
    const resize = () => {
      const w = el.scrollWidth / 2; // only half because we duplicate
      const seconds = Math.max(20, w / 60); // ~60px per second
      setDuration(seconds);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length]);

  if (!items.length) {
    return (
      <div
        className="flex h-10 items-center px-4 text-[12px]"
        style={{ background: "#111827", borderLeft: "2px solid #1D6FE8", color: "#9CA3AF", fontFamily: "'DM Sans', sans-serif" }}
      >
        Loading live headlines…
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex h-10 items-center overflow-hidden"
      style={{ background: "#111827", borderLeft: "2px solid #1D6FE8" }}
    >
      <span className="shrink-0 px-4 text-[10px] font-bold uppercase tracking-widest" style={{ color: "#1D6FE8" }}>
        ● Live
      </span>
      <div className="relative flex-1 overflow-hidden">
        <div
          ref={trackRef}
          className="flex"
          style={{
            animation: `marquee ${duration}s linear infinite`,
            animationPlayState: paused ? "paused" : "running",
            width: "max-content",
          }}
        >
          <TickerRow items={items} />
          <TickerRow items={items} />
        </div>
      </div>
    </div>
  );
};
