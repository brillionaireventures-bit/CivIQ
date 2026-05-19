import { useEffect, useState } from "react";

const KEY = "civiq.swipeHintSeen";

/**
 * One-time animated hint shown on the first visit to Home.
 * Auto-dismisses after 2s or on tap.
 */
export const SwipeHint = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(KEY)) return;
    setShow(true);
    const t = setTimeout(dismiss, 2000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dismiss = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // ignore
    }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      onClick={dismiss}
      className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-background/70 backdrop-blur-sm"
    >
      <div className="relative h-12 w-48 overflow-hidden">
        <div className="absolute top-1/2 -translate-y-1/2 text-3xl animate-[swipeHint_1.6s_ease-in-out_infinite]">
          👆
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-foreground">
        Swipe to navigate between screens
      </p>
      <style>{`
        @keyframes swipeHint {
          0% { left: 80%; opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { left: 0%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};
