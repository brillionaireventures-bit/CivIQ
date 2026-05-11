import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";
import { CopyrightFooter } from "@/components/CopyrightFooter";

const SECTIONS = [
  {
    id: 1,
    title: "What We Collect",
    content: `CivIQ collects only what is necessary to provide the service:\n\n• ZIP code or address — used at the moment of lookup to find your representatives. Not retained or linked to your identity.\n• Anonymous usage analytics — aggregated page views and feature taps so we can improve the product.\n• Device and browser metadata — used for debugging and security (e.g., browser type, OS).`,
  },
  {
    id: 2,
    title: "What We Do Not Collect",
    content: `• We do not sell your personal information to any third party — ever.\n• We do not store your political affiliation, party preference, or voting intent.\n• We do not collect contact lists, photos, or microphone/camera data.\n• We do not collect precise GPS location.\n• We do not build advertising profiles about you.`,
  },
  {
    id: 3,
    title: "Cookies and Analytics",
    content: `CivIQ uses first-party cookies for session management and user preferences. We use aggregated, privacy-respecting product analytics to understand which features are useful. We do not use third-party advertising trackers and we do not share data with ad networks.`,
  },
  {
    id: 4,
    title: "Third-Party APIs",
    content: `When you look up your representatives, your address or ZIP code is sent to address-resolution services such as Geocodio and the U.S. Census Bureau Geocoder. Their handling of that data is governed by their respective privacy policies. We send only what is necessary to complete the lookup.`,
  },
  {
    id: 5,
    title: "Children's Privacy",
    content: `CivIQ is not directed at children under the age of 13. We do not knowingly collect personal information from children under 13. If you believe a child has provided personal information to CivIQ, please contact us and we will delete it.`,
  },
  {
    id: 6,
    title: "Data Retention and Your Rights",
    content: `We retain anonymous analytics for as long as necessary to operate and improve the product. You may request that we delete any information associated with you by emailing brillionaireventures@gmail.com. We will respond within 30 days.`,
  },
  {
    id: 7,
    title: "Changes to This Policy",
    content: `We may update this Privacy Policy from time to time. Material changes will be posted on this page with an updated effective date. Your continued use of CivIQ after changes are posted constitutes acceptance of the updated policy.`,
  },
  {
    id: 8,
    title: "Contact",
    content: `Questions about this Privacy Policy?\n\nBrillionaire Ventures\nCameron Cannon, Founder\nEmail: brillionaireventures@gmail.com\nLocation: Atlanta, Georgia`,
  },
];

const Privacy = () => {
  useEffect(() => {
    document.title = "Privacy Policy · CivIQ";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="container flex h-14 items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <Logo />
          <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            <ShieldCheck className="h-4 w-4 text-primary" /> Privacy
          </div>
        </div>
      </header>

      <main className="container max-w-3xl py-10">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
            Privacy Policy
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl">
            Your data, respected.
          </h1>
          <p className="mt-3 text-xs text-muted-foreground">
            Effective May 4, 2026 · Version 1.0
          </p>
          <p className="text-xs text-muted-foreground">
            Brillionaire Ventures · Cameron Cannon, Founder · Atlanta, Georgia
          </p>
        </div>

        <div
          onContextMenu={(e) => e.preventDefault()}
          className="mt-8 rounded-2xl border border-border bg-card p-6 select-none md:p-8"
        >
          {SECTIONS.map((s, i) => (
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
      </main>

      <CopyrightFooter />
    </div>
  );
};

export default Privacy;
