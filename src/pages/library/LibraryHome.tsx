import { CivipediaBackBar } from "@/components/library/CivipediaBackBar";
import { Link } from "react-router-dom";
import { BookOpen, Building2, Crown, ScrollText, Clock, Users } from "lucide-react";

const sections = [
  { to: "/civipedia/documents", title: "Founding Documents", desc: "Constitution, Bill of Rights, Declaration", icon: ScrollText },
  { to: "/civipedia/structure", title: "Government Structure", desc: "Three branches & how a bill becomes a law", icon: Building2 },
  { to: "/civipedia/presidents", title: "Presidents", desc: "Every president from Washington to today", icon: Crown },
  { to: "/civipedia/policies", title: "Policy Center", desc: "Live executive orders & policy database", icon: BookOpen },
  { to: "/civipedia/timeline", title: "U.S. Timeline", desc: "Key events in American history", icon: Clock },
  { to: "/civipedia/directory", title: "Government Directory", desc: "Current officials across all branches", icon: Users },
];

export default function LibraryHome() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <CivipediaBackBar to="/demo" label="Back to app" />
      <div className="container max-w-5xl py-12">
        <header className="mb-10">
          <p className="text-xs uppercase tracking-widest text-accent">CivIQ Library</p>
          <h1 className="mt-2 text-4xl font-bold">A reference for American democracy.</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Founding documents, the structure of government, every president, live policy data, and a directory of who currently holds power.
          </p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2">
          {sections.map(({ to, title, desc, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group rounded-xl border border-border/60 bg-card/40 p-5 transition hover:border-accent/60 hover:bg-card"
            >
              <Icon className="h-6 w-6 text-accent" />
              <h2 className="mt-3 text-lg font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
            </Link>
          ))}
        </div>
        {/* TODO: paste richer LibraryHome content here */}
      </div>
    </div>
  );
}
