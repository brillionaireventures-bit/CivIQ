import { useEffect, useState } from "react";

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

export const LiveNewsTicker = ({ items }: { items: TickerItem[] }) => {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % items.length), 8000);
    return () => clearInterval(t);
  }, [paused, items.length]);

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

  const item = items[idx];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex h-10 items-center overflow-hidden px-4"
      style={{ background: "#111827", borderLeft: "2px solid #1D6FE8" }}
    >
      <span className="mr-2 text-[10px] font-bold uppercase tracking-widest" style={{ color: "#1D6FE8" }}>
        ● Live
      </span>
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        key={item.id}
        className="flex flex-1 items-center gap-2 truncate text-[14px] transition hover:opacity-80"
        style={{ color: "#E5E7EB", fontFamily: "'DM Sans', sans-serif" }}
      >
        <span aria-hidden>{item.sourceIcon}</span>
        <span className="truncate">{item.title}</span>
        <span className="ml-auto whitespace-nowrap text-[11px]" style={{ color: "#6B7280" }}>
          {item.source} · {timeAgo(item.publishedAt)}
        </span>
      </a>
    </div>
  );
};
