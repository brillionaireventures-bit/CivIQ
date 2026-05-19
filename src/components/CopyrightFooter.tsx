import { Link } from "react-router-dom";

export const CopyrightFooter = ({ compact = false }: { compact?: boolean }) => (
  <div
    className={`border-t border-border/60 bg-background ${
      compact ? "py-4" : "py-6"
    }`}
  >
    <div className="container flex flex-col items-center justify-between gap-2 text-center text-[11px] text-muted-foreground md:flex-row md:text-left">
      <p>
        civiqforus.com · © 2026 Brillionaire Ventures. All rights reserved. CivIQ™ is a
        trademark of Brillionaire Ventures · Cameron Cannon, Founder · Atlanta, GA.
      </p>
      <div className="flex items-center gap-3">
        <Link to="/terms" className="hover:text-foreground hover:underline">
          Terms
        </Link>
        <span aria-hidden>·</span>
        <Link to="/privacy" className="hover:text-foreground hover:underline">
          Privacy
        </Link>
        <span aria-hidden>·</span>
        <a
          href="mailto:brillionaireventures@gmail.com"
          className="hover:text-foreground hover:underline"
        >
          Contact
        </a>
      </div>
    </div>
  </div>
);
