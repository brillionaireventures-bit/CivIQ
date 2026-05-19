import { Pencil } from "lucide-react";
import { useDemo } from "../DemoContext";

/** Floating gold compose bubble — bottom-right, above tabbar. */
export const ComposeFAB = () => {
  const { setComposeOpen, composeOpen, profileOpen } = useDemo();
  if (composeOpen || profileOpen) return null;
  return (
    <button
      onClick={() => setComposeOpen(true)}
      aria-label="New post"
      className="absolute bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition hover:scale-105"
      style={{ background: "#F0A500", color: "#0b1530" }}
    >
      <Pencil className="h-5 w-5" strokeWidth={2.4} />
    </button>
  );
};
