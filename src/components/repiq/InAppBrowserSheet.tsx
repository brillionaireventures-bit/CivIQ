import { X, ChevronLeft } from "lucide-react";
import { useEffect } from "react";

interface Props {
  open: boolean;
  url: string | null;
  title?: string;
  onClose: () => void;
}

/**
 * In-app bottom-sheet browser. Renders an iframe — never opens a new tab.
 * Sits on top of the RepIQ modal (z-[110]).
 */
export const InAppBrowserSheet = ({ open, url, title, onClose }: Props) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open, onClose]);

  if (!open || !url) return null;

  return (
    <>
      <style>{`@keyframes iab-up { from { transform: translateY(100%);} to { transform: translateY(0);} }`}</style>
      <div
        className="fixed inset-0 z-[109] bg-black/55"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title ?? "Webpage"}
        className="fixed inset-x-0 bottom-0 z-[110] flex h-[88vh] flex-col rounded-t-3xl border-t border-border bg-background shadow-2xl"
        style={{ animation: "iab-up 240ms ease-out" }}
      >
        <div className="flex items-center gap-2 border-b border-border p-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-sm font-semibold text-[#F0A500] hover:bg-muted"
          >
            <ChevronLeft className="h-4 w-4" /> Back
          </button>
          <p className="min-w-0 flex-1 truncate text-center text-xs font-semibold text-muted-foreground">
            {title ?? url}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <iframe
          src={url}
          title={title ?? "Webpage"}
          className="flex-1 w-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          referrerPolicy="no-referrer"
        />
      </div>
    </>
  );
};
