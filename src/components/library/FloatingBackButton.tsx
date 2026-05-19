import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  threshold?: number;
  className?: string;
}

export const FloatingBackButton = ({ threshold = 300, className }: Props) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={cn(
        "fixed bottom-6 left-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-[#F0A500] text-black shadow-lg transition-opacity duration-200 hover:opacity-90",
        visible ? "opacity-100" : "pointer-events-none opacity-0",
        className,
      )}
    >
      <ChevronUp className="h-6 w-6" />
    </button>
  );
};

export default FloatingBackButton;
