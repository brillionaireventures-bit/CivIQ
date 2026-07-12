import { useEffect } from "react";
import { WorldView } from "@/civiq-world/components/WorldView";

interface GlobalLeadersModalProps {
  open: boolean;
  onClose: () => void;
}

export const GlobalLeadersModal = ({ open, onClose }: GlobalLeadersModalProps) => {
  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0"
      style={{ zIndex: 100, background: "#0A0E1A" }}
    >
      <button
        onClick={onClose}
        aria-label="Close globe"
        className="absolute flex items-center justify-center"
        style={{
          top: 16,
          right: 16,
          zIndex: 110,
          width: 36,
          height: 36,
          borderRadius: 10,
          background: "rgba(17,24,39,0.85)",
          border: "1px solid #1E2D45",
          color: "#F9FAFB",
          cursor: "pointer",
          fontSize: 16,
        }}
      >
        ✕
      </button>
      <WorldView />
    </div>
  );
};
