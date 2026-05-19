import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

interface Props {
  to?: string;
  label?: string;
}

/** Sticky back chevron — sits at top of every Civipedia page. */
export const CivipediaBackBar = ({ to = "/civipedia", label = "Back to Civipedia" }: Props) => (
  <div className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur">
    <div className="container max-w-5xl px-4 py-3">
      <Link
        to={to}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        {label}
      </Link>
    </div>
  </div>
);
