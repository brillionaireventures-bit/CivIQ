import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  direction: "left" | "right";
  onClick: () => void;
  /** Reset visibility (e.g. on tab change). */
  resetKey?: string | number;
}

/**
 * Small chevron pinned to the screen edge that fades after inactivity.
 * Visible for 2s on mount, then fades; reappears for 3s on activity.
 */
export const EdgeArrow = ({ direction, onClick, resetKey }: Props) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 2000);
    return () => clearTimeout(t);
  }, [resetKey]);

  useEffect(() => {
    const onActivity = () => {
      setVisible(true);
      clearTimeout((onActivity as any)._t);
      (onActivity as any)._t = setTimeout(() => setVisible(false), 3000);
    };
    window.addEventListener("touchstart", onActivity, { passive: true });
    window.addEventListener("mousemove", onActivity);
    return () => {
      window.removeEventListener("touchstart", onActivity);
      window.removeEventListener("mousemove", onActivity);
      clearTimeout((onActivity as any)._t);
    };
  }, []);

  const Icon = direction === "left" ? ChevronLeft : ChevronRight;

  return (
    <button
      onClick={onClick}
      aria-label={direction === "left" ? "Previous tab" : "Next tab"}
      className={cn(
        "absolute top-1/2 z-30 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full",
        "bg-background/60 text-foreground backdrop-blur-sm ring-1 ring-border/60",
        "transition-opacity duration-300",
        direction === "left" ? "left-1" : "right-1",
        visible ? "opacity-80" : "pointer-events-none opacity-0",
      )}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
};
