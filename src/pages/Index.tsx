import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  MessageCircle,
  Quote,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Vote,
  X as XIcon,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { CopyrightFooter } from "@/components/CopyrightFooter";
import { PhoneFrame } from "@/components/PhoneFrame";
import { FeedApp } from "@/feed/FeedApp";
import { FindMyReps } from "@/components/FindMyReps";
import { LaunchNotifyForm } from "@/components/LaunchNotifyForm";
import heroPhoto from "@/assets/hero-citizen.jpg";
import appStoreBadge from "@/assets/app-store-badge.svg";
import googlePlayBadge from "@/assets/google-play-badge.svg";

const features = [
  {
    icon: MessageCircle,
    title: "Civic-first social feed",
    body:
      "A Twitter-style feed where every post can attach a real congressional vote — debate ideas with receipts, not vibes.",
  },
  {
    icon: Award,
    title: "Civic Index credibility score",
    body:
      "Earn points by passing civic-knowledge quizzes. Higher tier = higher in the feed. Newcomers start at the bottom.",
  },
  {
    icon: Scale,
    title: "Political outlook badges",
    body:
      "Set your stances on 8 issues + a values quiz. Every post shows where the author is coming from — no more guessing.",
  },
  {
    icon: Users,
    title: "Disagree constructively",
    body:
      "Agree, Disagree, Reply, or flag for missing context. Replies surface different viewpoints, not echo chambers.",
  },
  {
    icon: Vote,
    title: "Vote-context attachments",
    body:
      "Pin a real bill to your post — CHIPS Act, IRA, Student Loan Relief — with how your rep voted and the final result.",
  },
  {
    icon: ShieldCheck,
    title: "Built-in guardrails",
    body:
      "Posts flagged 3+ times get a warning label. Knowledge gates, not deletion — a healthier civic conversation.",
  },
];

const testimonials = [
  {
    quote:
      "I'd use an app that showed how reps vote on student loans. I'd pay $3-5/month for that.",
    name: "Junior, Political Science",
    org: "Clark Atlanta University",
  },
  {
    quote:
      "GovTrack is ugly and hard to navigate. I need something mobile-first. The quizzes are a great idea.",
    name: "Senior, Pre-Law",
    org: "Spelman College",
  },
  {
    quote:
      "I print GovTrack PDFs for my 200 members. If this were free for orgs, I'd push it to all of them.",
    name: "Community Organizer",
    org: "NAACP Atlanta",
  },
  {
    quote:
      "This could reduce our inbound confusion calls significantly. We're open to piloting as a constituent resource.",
    name: "Constituent Outreach",
    org: "Rep. Williams' Office",
  },
];

const competition = [
  { feature: "Mobile-first app", civiq: true, gov: false, ballot: false, vote: false },
  { feature: "Plain-language bill summaries", civiq: true, gov: false, ballot: false, vote: false },
  { feature: "Live nonpartisan news", civiq: true, gov: false, ballot: false, vote: false },
  { feature: "Interactive civic quizzes", civiq: true, gov: false, ballot: false, vote: false },
  { feature: "Vote tracking", civiq: true, gov: true, ballot: true, vote: true },
  { feature: "Rep contact directory", civiq: true, gov: true, ballot: true, vote: true },
  { feature: "B2B org licensing", civiq: true, gov: false, ballot: false, vote: false },
];

const stats = [
  { num: "52M", label: "Gen Z eligible voters" },
  { num: "74%", label: "of Americans don't know how their rep voted" },
  { num: "27%", label: "Gen Z turnout in 2022 midterms" },
  { num: "$1.2B", label: "civic tech market, growing 18% YoY" },
];

const fundUse = [
  { pct: 35, amt: "$2,625", label: "API integration", body: "ProPublica + Congress.gov live data" },
  { pct: 25, amt: "$1,875", label: "Content & marketing", body: "TikTok + IG civic education campaign" },
  { pct: 20, amt: "$1,500", label: "App store launch", body: "Apple + Google submission" },
  { pct: 12, amt: "$900", label: "Infrastructure", body: "Hosting, storage, domains" },
  { pct: 8, amt: "$600", label: "Civic tech network", body: "Knight, Democracy Fund outreach" },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
            <a href="#problem" className="text-muted-foreground hover:text-foreground">Problem</a>
            <a href="#features" className="text-muted-foreground hover:text-foreground">Features</a>
            <a href="#traction" className="text-muted-foreground hover:text-foreground">Traction</a>
            <a href="#ask" className="text-muted-foreground hover:text-foreground">The Ask</a>
            <Link to="/library" className="text-muted-foreground hover:text-foreground">Library</Link>
          </nav>
          <Link
            to="/demo"
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition hover:bg-foreground/90"
          >
            Try the demo <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden bg-hero">
        <div className="container relative grid gap-10 py-16 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-24 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
              <Sparkles className="h-3 w-3 text-accent" /> Introducing CivIQ Feed · Social, with sources.
            </span>
            <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] tracking-tight text-balance md:text-6xl lg:text-7xl">
              The civic
              <br />
              <span className="text-secondary">social network</span>
              <br />
              built on receipts.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground text-balance">
              CivIQ Feed is a Twitter-style community where every post can attach a real
              congressional vote, every user earns a Civic Index score from civic-knowledge
              quizzes, and political outlook is on the table — not hidden.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/feed"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-glow transition hover:translate-y-[-1px]"
              >
                Open CivIQ Feed <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/demo"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-6 py-3 text-sm font-semibold backdrop-blur transition hover:border-foreground"
              >
                Try the full app demo
              </Link>
            </div>

            {/* App store badges */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#"
                data-placeholder="true"
                aria-label="Download CivIQ on the App Store (coming soon)"
                className="inline-block transition hover:translate-y-[-1px]"
              >
                <img
                  src={appStoreBadge}
                  alt="Download on the App Store"
                  width={180}
                  height={60}
                  className="h-12 w-auto"
                />
              </a>
              <a
                href="#"
                data-placeholder="true"
                aria-label="Get CivIQ on Google Play (coming soon)"
                className="inline-block transition hover:translate-y-[-1px]"
              >
                <img
                  src={googlePlayBadge}
                  alt="Get it on Google Play"
                  width={180}
                  height={60}
                  className="h-12 w-auto"
                />
              </a>
            </div>

            {/* Quick stats strip */}
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="font-display text-2xl font-bold text-foreground">
                    {s.num}
                  </dt>
                  <dd className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                    {s.label}
                  </dd>
                </div>
              ))}
            </dl>

            <FindMyReps />
          </motion.div>

          {/* Phone preview — CivIQ Feed live */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            className="relative flex justify-center md:justify-end"
          >
            <div className="absolute -right-10 -top-10 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
            <div className="absolute -bottom-10 -left-6 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
            <div className="relative animate-float">
              <PhoneFrame className="h-[640px] w-[300px] sm:h-[680px] sm:w-[320px]">
                <FeedApp />
              </PhoneFrame>
            </div>
          </motion.div>
        </div>
      </section>

      {/* LAUNCH NOTIFY */}
      <LaunchNotifyForm />

      {/* SOCIAL PROOF MARQUEE */}
      <section className="border-y border-border/40 bg-muted/30 py-6">
        <div className="container">
          <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Built with insight from
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm font-display font-semibold text-muted-foreground">
            <span>Clark Atlanta University</span>
            <span>·</span>
            <span>Rep. Nikema Williams' District Office</span>
            <span>·</span>
            <span>NAACP Atlanta</span>
            <span>·</span>
            <span>Spelman College</span>
            <span>·</span>
            <span>Georgia State University</span>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section id="problem" className="container py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-secondary">
            The problem
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl text-balance">
            Democracy requires an informed citizenry. We don't have one.
          </h2>
        </div>

        <div className="mx-auto mt-12 max-w-5xl">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { stat: "74%", body: "of Americans don't know how their rep voted on key issues", src: "Pew" },
              { stat: "27%", body: "Gen Z voter turnout in 2022 midterms — not apathy, but lack of access", src: "CIRCLE" },
              { stat: "3+", body: "different apps required to piece together basic political information today", src: "User research" },
            ].map((p) => (
              <div key={p.stat} className="rounded-2xl border border-border bg-card p-6">
                <p className="font-display text-5xl font-bold text-secondary">{p.stat}</p>
                <p className="mt-3 text-sm text-foreground">{p.body}</p>
                <p className="mt-2 text-[11px] uppercase tracking-wider text-muted-foreground">{p.src}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-4">Existing solution</th>
                  <th className="p-4">Why it fails</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  ["GovTrack / Congress.gov", "Desktop-only, data-heavy, built for policy experts — not everyday voters"],
                  ["Ballotpedia", "Encyclopedia format. No personalization, no news, no education layer"],
                  ["Partisan news media", "Trusted by only 26% of Americans under 30 for political information"],
                  ["Nothing on mobile", "Zero mobile-first apps combine vote tracking + news + civic education"],
                ].map(([sol, fail]) => (
                  <tr key={sol}>
                    <td className="p-4 font-semibold">{sol}</td>
                    <td className="p-4 text-muted-foreground">{fail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SOLUTION / FEATURES */}
      <section id="features" className="bg-ink py-24 text-background">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              The solution
            </p>
            <h2 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl text-balance">
              A social feed where credibility is earned, not assumed.
            </h2>
            <p className="mt-4 text-lg text-background/70">
              CivIQ Feed flips the social-media script: knowledge boosts your reach,
              your political outlook is transparent, and every claim can be tied to a real
              vote in Congress.
            </p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="group rounded-2xl border border-background/10 bg-background/5 p-6 transition hover:border-accent/40 hover:bg-background/10"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-bold">{f.title}</h3>
                <p className="mt-2 text-sm text-background/70">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-secondary">
            How it works
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl text-balance">
            From silent scroller to credible voice in 3 steps
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { n: "01", t: "Set your outlook", b: "Pick stances on 8 issues, take a 10-question values quiz, and choose identity tags. Your profile badge shows it on every post." },
            { n: "02", t: "Earn your Civic Index", b: "Pass civic-knowledge quizzes — Bill of Rights, Electoral College, how Congress works — to climb tiers from Newcomer to CivIQ Elite." },
            { n: "03", t: "Post with receipts", b: "Drop a 280-character take and pin a real congressional vote. Higher Civic Index + vote context = higher in everyone's feed." },
          ].map((step) => (
            <div key={step.n} className="rounded-2xl border border-border bg-card p-6">
              <p className="font-display text-5xl font-bold text-accent">{step.n}</p>
              <h3 className="mt-3 font-display text-xl font-bold">{step.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.b}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            to="/feed"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-glow transition hover:translate-y-[-1px]"
          >
            Open CivIQ Feed <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* COMPETITION */}
      <section className="container py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-secondary">
            Why CivIQ wins
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl text-balance">
            The only mobile-first civic app that does all five.
          </h2>
        </div>

        <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-4">Feature</th>
                <th className="p-4 text-center text-accent-foreground bg-accent">CivIQ</th>
                <th className="p-4 text-center">GovTrack</th>
                <th className="p-4 text-center">Ballotpedia</th>
                <th className="p-4 text-center">VoteSmart</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {competition.map((row) => (
                <tr key={row.feature}>
                  <td className="p-4 font-medium">{row.feature}</td>
                  <td className="p-4 text-center bg-accent/5">{row.civiq ? <CheckCircle2 className="mx-auto h-5 w-5 text-success" /> : <XIcon className="mx-auto h-5 w-5 text-muted-foreground/50" />}</td>
                  <td className="p-4 text-center">{row.gov ? <CheckCircle2 className="mx-auto h-5 w-5 text-success" /> : <XIcon className="mx-auto h-5 w-5 text-muted-foreground/50" />}</td>
                  <td className="p-4 text-center">{row.ballot ? <CheckCircle2 className="mx-auto h-5 w-5 text-success" /> : <XIcon className="mx-auto h-5 w-5 text-muted-foreground/50" />}</td>
                  <td className="p-4 text-center">{row.vote ? <CheckCircle2 className="mx-auto h-5 w-5 text-success" /> : <XIcon className="mx-auto h-5 w-5 text-muted-foreground/50" />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* TRACTION */}
      <section id="traction" className="bg-muted/40 py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-secondary">
              Traction & validation
            </p>
            <h2 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl text-balance">
              Early signal is strong.
            </h2>
            <div className="mx-auto mt-6 inline-flex max-w-2xl items-center gap-2 rounded-full border border-success/30 bg-success/10 px-4 py-2 text-sm font-medium text-success">
              <CheckCircle2 className="h-4 w-4" />
              Fully functional MVP — 5 screens, all 535 members of Congress loaded
            </div>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {testimonials.map((t) => (
              <figure key={t.name} className="rounded-2xl border border-border bg-card p-6">
                <Quote className="h-5 w-5 text-accent" />
                <blockquote className="mt-3 font-display text-lg leading-snug text-foreground">
                  "{t.quote}"
                </blockquote>
                <figcaption className="mt-4 text-sm">
                  <span className="font-semibold">{t.name}</span>
                  <span className="text-muted-foreground"> · {t.org}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* TEAM */}
      <section className="container py-24">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-center">
          <div className="relative overflow-hidden rounded-3xl">
            <img
              src={heroPhoto}
              alt="A young voter on the steps of the U.S. Capitol"
              width={720}
              height={1080}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-secondary">
              The team
            </p>
            <h2 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl text-balance">
              Built by someone inside the system.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Cameron Cannon — Clark Atlanta University, Dual-Degree
              Engineering, GPA 3.7. Founder of CivIQ + Solarise nonprofit.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {[
                "Intern — Congresswoman Nikema Williams' Atlanta District Office",
                "CAU Office of Governmental Affairs — under AVP Dr. Marshall Taggart",
                "Founder, Solarise — community solar nonprofit, Southwest Atlanta",
                "Borlaug Scholar — World Food Prize land remediation proposal, Tanzania",
                "Former NAACP Chapter President — University of Nebraska-Lincoln",
                "Former ASUN Senator — UNL Student Government",
              ].map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* USE OF FUNDS / ASK */}
      <section id="ask" className="bg-ink py-24 text-background">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              The ask
            </p>
            <h2 className="mt-3 font-display text-5xl font-bold leading-tight md:text-6xl text-balance">
              We're asking for <span className="text-accent">$7,500</span>
            </h2>
            <p className="mt-4 text-lg text-background/70">
              To launch CivIQ publicly, integrate live congressional data, and
              put it in the hands of 52 million Gen Z voters.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-4xl space-y-3">
            {fundUse.map((f) => (
              <div
                key={f.label}
                className="flex flex-col gap-2 rounded-2xl border border-background/10 bg-background/5 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4 sm:w-64">
                  <span className="font-display text-2xl font-bold text-accent">
                    {f.pct}%
                  </span>
                  <span className="font-display text-xl font-bold">{f.amt}</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{f.label}</p>
                  <p className="text-sm text-background/70">{f.body}</p>
                </div>
                <div className="hidden h-2 w-32 overflow-hidden rounded-full bg-background/10 sm:block">
                  <div className="h-full bg-accent" style={{ width: `${f.pct * 2}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center gap-4">
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-base font-semibold text-accent-foreground shadow-glow transition hover:translate-y-[-1px]"
            >
              Open the live demo <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="font-display text-base italic text-background/60">
              "Democracy only works when people are informed. CivIQ makes that possible."
            </p>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="border-t border-border/40 bg-muted/30 py-20">
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-secondary">
                About
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl text-balance">
                The founder behind CivIQ
              </h2>
            </div>

            <div className="mt-12 grid items-center gap-10 md:grid-cols-[auto_1fr]">
              {/* Photo placeholder */}
              <div
                role="img"
                aria-label="Cameron Cannon, Founder of CivIQ"
                className="mx-auto flex h-[200px] w-[200px] items-center justify-center rounded-full border border-border bg-card shadow-sm"
              >
                <span className="font-display text-5xl font-bold text-muted-foreground">
                  CC
                </span>
              </div>

              <div className="text-center md:text-left">
                <h3 className="font-display text-2xl font-bold">Cameron Cannon</h3>
                <p className="mt-1 text-sm font-medium uppercase tracking-wider text-accent">
                  Founder &amp; CEO
                </p>
                <p className="mt-4 text-base text-muted-foreground text-balance">
                  Cameron founded CivIQ to give Gen Z the civic tools their generation
                  actually deserves. He's building the first mobile-native home for vote
                  tracking, nonpartisan news, and civic education — from Atlanta.
                </p>
                <p className="mt-6 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground md:justify-start">
                  <span>Built in Atlanta, GA</span>
                  <span aria-hidden>·</span>
                  <span>Brillionaire Ventures LLC</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border bg-background">
        <div className="container flex flex-col items-center justify-between gap-4 py-10 md:flex-row">
          <Logo />
          <p className="text-xs text-muted-foreground">
            CivIQ™ · Cameron Cannon · Clark Atlanta University · NVC 2026
          </p>
          <Link
            to="/demo"
            className="text-xs font-semibold text-secondary hover:underline"
          >
            Try the demo →
          </Link>
        </div>
      </footer>
      <CopyrightFooter />
    </div>
  );
};

export default Index;
