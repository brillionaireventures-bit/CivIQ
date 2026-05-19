import { useEffect, useState } from "react";

interface Props {
  count: number;
  label: string; // e.g. "stories", "vote"
  onTap: () => void;
}

/** Pulsing gold banner — auto-dismisses after 10s. */
export const NewContentBanner = ({ count, label, onTap }: Props) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (count <= 0) { setVisible(false); return; }
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 10_000);
    return () => window.clearTimeout(t);
  }, [count]);

  if (!visible || count <= 0) return null;

  return (
    <button
      onClick={() => { setVisible(false); onTap(); }}
      className="sticky top-0 z-20 mx-3 my-2 flex w-[calc(100%-1.5rem)] items-center justify-center gap-2 rounded-full bg-[#F0A500] px-4 py-2 text-xs font-bold text-black shadow-md animate-pulse"
    >
      <span className="h-2 w-2 rounded-full bg-black/70" />
      {count} new {label}{count === 1 ? "" : "s"} — tap to load
    </button>
  );
};
