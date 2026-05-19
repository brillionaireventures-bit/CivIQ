import { ReactNode, TouchEvent, useRef } from "react";

interface Props {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  /** Detail screens: only trigger right-swipe-back if it started near left edge. */
  edgeBackOnly?: boolean;
  /** Minimum horizontal travel distance (px). */
  minDistance?: number;
  /** Edge zone width (px) when edgeBackOnly is true. */
  edgeZone?: number;
  /** Distance required for edge back (px). */
  edgeDistance?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Detects horizontal swipes and calls the relevant handler.
 * Ignores vertical scrolls (|dy| > |dx|).
 */
export const SwipeNavigator = ({
  onSwipeLeft,
  onSwipeRight,
  edgeBackOnly = false,
  minDistance = 50,
  edgeZone = 20,
  edgeDistance = 80,
  className,
  children,
}: Props) => {
  const start = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    start.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (!start.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.current.x;
    const dy = t.clientY - start.current.y;
    const startX = start.current.x;
    start.current = null;

    // Vertical scroll wins — ignore.
    if (Math.abs(dy) >= Math.abs(dx)) return;

    if (edgeBackOnly) {
      if (dx > 0 && startX <= edgeZone && Math.abs(dx) >= edgeDistance) {
        onSwipeRight?.();
      }
      return;
    }

    if (Math.abs(dx) < minDistance) return;
    if (dx < 0) onSwipeLeft?.();
    else onSwipeRight?.();
  };

  return (
    <div className={className} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {children}
    </div>
  );
};
