import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { PhoneFrame } from "@/components/PhoneFrame";
import { DemoApp } from "@/demo/DemoApp";

const Demo = () => {
  return (
    <div className="min-h-screen bg-hero">
      {/* Top bar — desktop */}
      <header className="hidden border-b border-border/40 bg-background/70 backdrop-blur md:block">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to CivIQ
          </Link>
          <Logo />
          <span className="text-xs text-muted-foreground">Live interactive prototype</span>
        </div>
      </header>

      {/* Mobile: full-screen app */}
      <div className="md:hidden">
        <div className="fixed inset-0 bg-background">
          <DemoApp />
        </div>
        <Link
          to="/"
          aria-label="Back"
          className="fixed left-3 top-3 z-[60] rounded-full bg-background/80 p-2 shadow-soft backdrop-blur"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      {/* Desktop: phone frame */}
      <main className="hidden md:block">
        <div className="container py-10">
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_auto_1fr]">
            {/* Left copy */}
            <div className="hidden lg:block lg:pt-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-secondary">
                The CivIQ app
              </p>
              <h1 className="mt-2 font-display text-4xl font-bold leading-tight">
                A working prototype, in your browser.
              </h1>
              <p className="mt-3 text-muted-foreground">
                Try every screen — search a rep, view their votes with plain-English
                bill summaries, browse curated news, and complete a civic education
                quiz to earn your badge.
              </p>
              <ul className="mt-6 space-y-2 text-sm">
                <li>1. Tap <b>Discover</b> to find a rep.</li>
                <li>2. Open one to see <b>real votes</b> with plain-English summaries.</li>
                <li>3. Browse <b>News</b> filtered by category.</li>
                <li>4. Take a <b>Learn</b> guide and complete the quiz.</li>
                <li>5. Check your <b>Profile</b> for your civic engagement score.</li>
              </ul>
            </div>

            {/* Phone */}
            <div className="flex justify-center">
              <PhoneFrame className="h-[720px] w-[360px]">
                <DemoApp />
              </PhoneFrame>
            </div>

            {/* Right copy */}
            <div className="hidden lg:block lg:pt-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-secondary">
                Note for judges
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold leading-tight">
                Hybrid data approach
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Reps, votes, and news are curated for a reliable demo. With the
                $7,500 ask, we'll wire up <b>ProPublica Congress</b> and
                <b> Congress.gov</b> APIs so all 535 members appear with live
                voting records.
              </p>
              <div className="mt-6 rounded-xl border border-border bg-card p-4 text-sm">
                <p className="font-semibold">Built with</p>
                <p className="mt-1 text-muted-foreground">
                  React Native + Expo (mobile MVP) · React + Vite (this web demo)
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Demo;
