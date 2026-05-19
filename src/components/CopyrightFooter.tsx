import { Link } from "react-router-dom";
import { Instagram, Linkedin, Twitter } from "lucide-react";

// TikTok isn't in lucide-react — small inline brand mark.
const TikTokIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M19.6 6.3a5.5 5.5 0 0 1-3.4-1.2 5.5 5.5 0 0 1-2-3.6h-3.4v13.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .6 0 .9.1V8.9a6 6 0 1 0 5.1 6V9.3a8.8 8.8 0 0 0 5.4 1.9V7.8c-.1 0-.1 0 0-1.5z" />
  </svg>
);

// TODO: replace these with real CivIQ social handles once accounts are live.
const socials = [
  { label: "CivIQ on TikTok", href: "#", Icon: TikTokIcon },
  { label: "CivIQ on Instagram", href: "#", Icon: Instagram },
  { label: "CivIQ on LinkedIn", href: "#", Icon: Linkedin },
  { label: "CivIQ on Twitter", href: "#", Icon: Twitter },
] as const;

const footerLinks = [
  { label: "About", to: "/#about", external: false, anchor: true },
  { label: "Press", to: "/press", external: false, anchor: false },
  { label: "Terms of Service", to: "/terms", external: false, anchor: false },
  { label: "Privacy Policy", to: "/privacy", external: false, anchor: false },
] as const;

export const CopyrightFooter = ({ compact = false }: { compact?: boolean }) => (
  <footer
    className={`border-t border-border/60 bg-background ${compact ? "py-6" : "py-10"}`}
  >
    <div className="container flex flex-col items-center gap-6 text-center">
      {/* Social icons */}
      <div className="flex items-center gap-3">
        {socials.map(({ label, href, Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:border-foreground hover:text-foreground"
          >
            <Icon className="h-4 w-4" />
          </a>
        ))}
      </div>

      {/* Footer nav */}
      <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
        {footerLinks.map((link) =>
          link.anchor ? (
            <a key={link.label} href={link.to} className="hover:text-foreground hover:underline">
              {link.label}
            </a>
          ) : (
            <Link
              key={link.label}
              to={link.to}
              className="hover:text-foreground hover:underline"
            >
              {link.label}
            </Link>
          )
        )}
        <a
          href="mailto:brillionaireventures@gmail.com"
          className="hover:text-foreground hover:underline"
        >
          Contact
        </a>
      </nav>

      {/* Copyright */}
      <p className="text-[11px] text-muted-foreground">
        civiqforus.com · © 2026 Brillionaire Ventures. All rights reserved. CivIQ™ is a
        trademark of Brillionaire Ventures · Cameron Cannon, Founder · Atlanta, GA.
      </p>
    </div>
  </footer>
);
