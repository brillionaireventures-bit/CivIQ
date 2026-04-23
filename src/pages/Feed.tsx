import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { PhoneFrame } from "@/components/PhoneFrame";
import { FeedApp } from "@/feed/FeedApp";

const Feed = () => {
  return (
    <div className="min-h-screen bg-hero">
      {/* Top bar — desktop */}
      <header className="hidden border-b border-border/40 bg-background/70 backdrop-blur md:block">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to CivIQ
          </Link>
          <Logo />
          <span className="text-xs text-muted-foreground">CivIQ Feed · Live prototype</span>
        </div>
      </header>

      {/* Mobile: full-screen app */}
      <div className="md:hidden">
        <div className="fixed inset-0 bg-[#0A1628]">
          <FeedApp />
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
            <div className="hidden lg:block lg:pt-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-secondary">CivIQ Feed</p>
              <h1 className="mt-2 font-display text-4xl font-bold leading-tight">
                A civic social network with context built in.
              </h1>
              <p className="mt-3 text-muted-foreground">
                Every post can attach a real congressional vote. Every user has a Civic Index
                score earned from civic-knowledge quizzes — higher tier = higher in the feed.
                Disagree well, with receipts.
              </p>
              <ul className="mt-6 space-y-2 text-sm">
                <li>1. Complete <b>onboarding</b> — set stances, take a values quiz, pick tags.</li>
                <li>2. Browse the <b>Feed</b> — posts ranked by Civic Index.</li>
                <li>3. Take a <b>Quiz</b> to grow your score and tier.</li>
                <li>4. <b>Compose</b> a post and attach a vote for boosted reach.</li>
                <li>5. Tap your badge (top-right) anytime to see your <b>profile</b>.</li>
              </ul>
            </div>

            <div className="flex justify-center">
              <PhoneFrame className="h-[720px] w-[360px]">
                <FeedApp />
              </PhoneFrame>
            </div>

            <div className="hidden lg:block lg:pt-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-secondary">Civic Index tiers</p>
              <h2 className="mt-2 font-display text-2xl font-bold leading-tight">
                The credibility ladder
              </h2>
              <ul className="mt-4 space-y-2 text-sm">
                <li className="flex items-center gap-2"><Dot c="hsl(222 15% 45%)" /> 0–99 · Newcomer</li>
                <li className="flex items-center gap-2"><Dot c="hsl(213 78% 52%)" /> 100–299 · Engaged Citizen</li>
                <li className="flex items-center gap-2"><Dot c="hsl(152 60% 42%)" /> 300–599 · Civic Scholar</li>
                <li className="flex items-center gap-2"><Dot c="hsl(270 60% 60%)" /> 600–999 · Democracy Fellow</li>
                <li className="flex items-center gap-2"><Dot c="hsl(43 96% 56%)" /> 1000+ · CivIQ Elite ★</li>
              </ul>
              <div className="mt-6 rounded-xl border border-border bg-card p-4 text-sm">
                <p className="font-semibold">Sample data</p>
                <p className="mt-1 text-muted-foreground">
                  6 sample users at every tier; 8 posts attached to CHIPS Act, Student Loan Relief,
                  Inflation Reduction Act, and the John Lewis Voting Rights Advancement Act.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const Dot = ({ c }: { c: string }) => (
  <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: c }} />
);

export default Feed;
