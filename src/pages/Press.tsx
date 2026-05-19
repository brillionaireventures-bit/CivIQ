/* © 2026 Brillionaire Ventures — CivIQ™ proprietary. */
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { CopyrightFooter } from "@/components/CopyrightFooter";

const Press = () => (
  <div className="min-h-screen bg-background text-foreground">
    <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <Logo />
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
      </div>
    </header>

    <main className="container max-w-2xl py-20">
      <p className="text-xs font-semibold uppercase tracking-widest text-secondary">
        Press
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl">
        Press inquiries
      </h1>
      <p className="mt-6 text-lg text-muted-foreground">
        CivIQ is a mobile-first civic platform built in Atlanta, Georgia, by Brillionaire
        Ventures LLC. For interviews, founder commentary, or press materials, please reach out.
      </p>

      <div className="mt-10 rounded-2xl border border-border bg-card p-6">
        <p className="text-sm font-semibold text-muted-foreground">Press contact</p>
        <a
          href="mailto:brillionaireventures@gmail.com?subject=CivIQ%20press%20inquiry"
          className="mt-2 inline-block font-display text-2xl font-bold text-foreground hover:text-accent"
        >
          brillionaireventures@gmail.com
        </a>
        <p className="mt-4 text-sm text-muted-foreground">
          Full press kit (logos, founder photo, product screenshots, and fact sheet) coming soon.
        </p>
      </div>

      <div className="mt-10 text-sm text-muted-foreground">
        <p>Cameron Cannon, Founder &amp; CEO · Atlanta, GA</p>
      </div>
    </main>

    <CopyrightFooter />
  </div>
);

export default Press;
