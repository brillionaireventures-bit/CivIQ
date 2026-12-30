import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Logo } from "@/components/Logo";
import { CopyrightFooter } from "@/components/CopyrightFooter";

const TERMS = [
  {
    id: 1,
    title: "Acceptance of Terms",
    content: `By accessing or using CivIQ ("the App"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms you may not use the App. These Terms constitute a legally binding agreement between you and Brillionaire Ventures ("Company," "we," "us," or "our"), owned and operated by Cameron Cannon.`,
  },
  {
    id: 2,
    title: "Ownership and Intellectual Property",
    content: `CivIQ, including its name, logo, design, code, content, features, and all associated materials, is the exclusive intellectual property of Brillionaire Ventures and Cameron Cannon. All rights are reserved.\n\nThe following are protected under U.S. and international copyright, trademark, and intellectual property law:\n\n• The CivIQ name and brand identity\n• The Brillionaire Ventures name and brand identity\n• The app's user interface, visual design, and layout\n• All original written content including civic education guides and quiz content\n• The source code and architecture of the application\n\nUnauthorized copying, reproduction, modification, distribution, transmission, display, or performance of any part of CivIQ is strictly prohibited and may result in civil and criminal penalties.`,
  },
  {
    id: 3,
    title: "Permitted Use",
    content: `You may use CivIQ solely for personal, noncommercial civic education and information purposes. You agree not to:\n\n• Copy, reproduce, or replicate the CivIQ app, design, or concept for any competing product or service\n• Reverse engineer, decompile, or attempt to extract the source code of the application\n• Use CivIQ data or content to build, train, or inform any artificial intelligence model or automated system\n• Scrape, harvest, or systematically collect data from CivIQ without written permission\n• Represent CivIQ or Brillionaire Ventures content as your own\n• Use the app for any unlawful purpose or in violation of any applicable law or regulation\n• Attempt to gain unauthorized access to any portion of the app or its backend systems`,
  },
  {
    id: 4,
    title: "Data Sources and Attribution",
    content: `CivIQ aggregates publicly available civic data from the following sources:\n\n• Congress.gov — Official U.S. legislative data provided by the Library of Congress\n• LegiScan — Legislative tracking data licensed under Creative Commons Attribution 4.0 International (CC BY 4.0)\n• OpenFEC / Federal Election Commission — Campaign finance data in the public domain\n• U.S. Census Bureau — American Community Survey demographic data in the public domain\n• Geocodio — Address to representative lookup service\n• Mapbox — Mapping services\n• NPR, PBS NewsHour, The Hill, CBS News, Fox News, ProPublica, Stateline, Ballotpedia News, Al Jazeera — Headlines and summaries via public RSS feeds\n\nCivIQ does not claim ownership of any government or third party data. LegiScan data is used in accordance with CC BY 4.0 license terms.`,
  },
  {
    id: 5,
    title: "Political Neutrality and Disclaimer",
    content: `CivIQ is a nonpartisan platform. We do not endorse, support, or oppose any political candidate, political party, ballot measure, or elected official. The presentation of voting records, news, and civic information is intended solely to inform users and does not constitute a political endorsement of any kind.\n\nCivIQ does not guarantee the accuracy, completeness, or timeliness of any information displayed in the app. All civic data is sourced from official government APIs and trusted public sources but may contain errors or lag behind real-time events. Users should verify important information through official government sources.`,
  },
  {
    id: 6,
    title: "Privacy",
    content: `Your use of CivIQ is also governed by our Privacy Policy available at /privacy. By using the app you consent to the data practices described in our Privacy Policy. CivIQ collects only what is necessary to provide the service and does not sell your personal information to any third party.`,
  },
  {
    id: 7,
    title: "No Warranty",
    content: `CivIQ is provided on an "as is" and "as available" basis without warranties of any kind, either express or implied. Brillionaire Ventures makes no warranty that the app will be uninterrupted, error-free, or free of viruses or other harmful components. Your use of the app is at your sole risk.`,
  },
  {
    id: 8,
    title: "Limitation of Liability",
    content: `To the fullest extent permitted by applicable law, Brillionaire Ventures and Cameron Cannon shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of or inability to use CivIQ. Our total liability to you for any claim arising from these Terms or your use of the app shall not exceed one hundred dollars ($100).`,
  },
  {
    id: 9,
    title: "Confidentiality During Demo Period",
    content: `During any demonstration, pitch, competition, or preview period, all features, designs, unreleased functionality, business strategy, and technical architecture shown or discussed in connection with CivIQ are confidential and proprietary information of Brillionaire Ventures. Recipients of any CivIQ demonstration agree not to disclose, reproduce, or use this information without prior written consent from Cameron Cannon.`,
  },
  {
    id: 10,
    title: "Governing Law",
    content: `These Terms shall be governed by and construed in accordance with the laws of the State of Georgia, without regard to its conflict of law provisions. Any dispute arising under these Terms shall be resolved exclusively in the state or federal courts located in Fulton County, Georgia, and you consent to personal jurisdiction in those courts.`,
  },
  {
    id: 11,
    title: "Contact Information",
    content: `If you have any questions about these Terms please contact us at:\n\nBrillionaire Ventures\nCameron Cannon, Founder\nEmail: brillionaireventures@gmail.com\nLocation: Atlanta, Georgia`,
  },
];

const Terms = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [timestamp, setTimestamp] = useState("");

  useEffect(() => {
    document.title = "Terms of Service · CivIQ";
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      const denom = scrollHeight - clientHeight;
      const pct = denom > 0 ? scrollTop / denom : 1;
      setProgress(Math.min(100, Math.round(pct * 100)));
      if (pct > 0.92) setScrolled(true);
    };
    onScroll();
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const ready = scrolled && accepted && name.trim() && email.trim();

  const handleAccept = () => {
    if (!ready) return;
    setTimestamp(
      new Date().toLocaleString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        timeZoneName: "short",
      })
    );
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container max-w-2xl py-16">
          <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-soft">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="font-display text-2xl font-bold">Terms Accepted</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your agreement has been recorded.
            </p>
            <dl className="mt-6 divide-y divide-border rounded-xl border border-border bg-background text-left text-sm">
              {[
                ["Name", name],
                ["Email", email],
                ["Accepted", timestamp],
                ["Document", "CivIQ Terms of Service v1.0"],
                ["Governing Law", "State of Georgia, USA"],
                ["Owner", "Brillionaire Ventures / Cameron Cannon"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-4 px-4 py-3">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">
              Screenshot or print this page for your records.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <Button onClick={() => window.print()}>Print / Save as PDF</Button>
              <Button variant="outline" asChild>
                <Link to="/">Back to CivIQ</Link>
              </Button>
            </div>
          </div>
        </main>
        <CopyrightFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <style>{`@media print { .no-print { display: none !important; } }`}</style>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur no-print">
        <div className="container flex h-14 items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <Logo />
          <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            <ShieldCheck className="h-4 w-4 text-primary" /> Legal Agreement
          </div>
        </div>
      </header>

      <main className="container max-w-3xl py-10">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
            Terms of Service
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl">
            User Agreement
          </h1>
          <p className="mt-3 text-xs text-muted-foreground">
            Effective May 4, 2026 · Version 1.0 · Governed by Georgia Law
          </p>
          <p className="text-xs text-muted-foreground">
            Brillionaire Ventures · Cameron Cannon, Founder · Atlanta, Georgia
          </p>
        </div>

        {/* Progress */}
        <div className="mt-8 no-print">
          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {scrolled ? (
              <span className="inline-flex items-center gap-1.5 text-success">
                <CheckCircle2 className="h-3.5 w-3.5" /> You have read the full document
              </span>
            ) : (
              `${progress}% read — scroll to continue`
            )}
          </p>
        </div>

        {/* Terms scroll box */}
        <div
          ref={scrollRef}
          onContextMenu={(e) => e.preventDefault()}
          className="mt-4 max-h-[520px] overflow-y-auto rounded-2xl border border-border bg-card p-6 select-none md:p-8"
        >
          {TERMS.map((s, i) => (
            <section key={s.id} className={i > 0 ? "mt-8 border-t border-border pt-8" : ""}>
              <div className="flex items-baseline gap-3">
                <span className="text-[11px] font-bold tracking-widest text-primary">
                  {String(s.id).padStart(2, "0")}
                </span>
                <h2 className="font-display text-lg font-bold">{s.title}</h2>
              </div>
              <div className="mt-3 space-y-3">
                {s.content.split("\n\n").map((p, pi) => (
                  <p key={pi} className="whitespace-pre-line text-[14px] leading-relaxed text-muted-foreground">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Acceptance */}
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 no-print md:p-8">
          <h2 className="font-display text-xl font-bold">Accept and Sign</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            By completing this form you confirm that you have read, understood, and
            agree to be bound by the CivIQ Terms of Service.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted-foreground">
                Full Legal Name *
              </label>
              <Input
                className="mt-1"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground">
                Email Address *
              </label>
              <Input
                className="mt-1"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm">
            <Checkbox
              checked={accepted}
              onCheckedChange={(v) => setAccepted(Boolean(v))}
              className="mt-0.5"
            />
            <span className="text-muted-foreground">
              I have read the complete Terms of Service and agree to all terms and
              conditions. I understand this is a legally binding agreement with
              Brillionaire Ventures and Cameron Cannon.
            </span>
          </label>

          {!scrolled && (
            <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
              ↑ Please scroll through the complete document before accepting.
            </p>
          )}

          <Button
            className="mt-5 w-full"
            onClick={handleAccept}
            disabled={!ready}
          >
            I Accept These Terms
          </Button>

          <p className="mt-3 text-[11px] text-muted-foreground">
            Your acceptance will be recorded with a timestamp for Brillionaire
            Ventures' records. Questions? Contact{" "}
            <a className="underline" href="mailto:brillionaireventures@gmail.com">
              brillionaireventures@gmail.com
            </a>
            .
          </p>
        </div>
      </main>

      <CopyrightFooter />
    </div>
  );
};

export default Terms;
