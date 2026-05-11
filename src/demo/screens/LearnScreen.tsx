import { useState } from "react";
import { ArrowLeft, CheckCircle2, Clock, Sparkles, ScrollText, Building2, Crown, BookOpen, Clock as ClockIcon, Users } from "lucide-react";

const civipediaSections = [
  { href: "/library/documents", title: "Founding Documents", desc: "Constitution, Bill of Rights, Declaration", icon: ScrollText },
  { href: "/library/structure", title: "Government Structure", desc: "Three branches & how a bill becomes law", icon: Building2 },
  { href: "/library/presidents", title: "Presidents", desc: "Washington to today", icon: Crown },
  { href: "/library/policies", title: "Policy Center", desc: "Live executive orders & policy", icon: BookOpen },
  { href: "/library/timeline", title: "U.S. Timeline", desc: "Key events in American history", icon: ClockIcon },
  { href: "/library/directory", title: "Directory", desc: "Current officials, all branches", icon: Users },
];
import { useDemo } from "../DemoContext";
import { guides } from "@/data/civiq";

export const LearnScreen = () => {
  const {
    selectedGuideId,
    setSelectedGuideId,
    completedGuides,
    markGuideComplete,
  } = useDemo();

  if (selectedGuideId) {
    const guide = guides.find((g) => g.id === selectedGuideId);
    if (!guide) return null;
    return (
      <GuideDetail
        guide={guide}
        onBack={() => setSelectedGuideId(null)}
        onComplete={() => {
          markGuideComplete(guide.id);
        }}
      />
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="px-5 pt-12 pb-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Learn
        </p>
        <h1 className="font-display text-2xl font-bold leading-tight">
          Civic literacy, in 5 minutes
        </h1>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-gold p-3">
          <Sparkles className="h-5 w-5 text-accent-foreground" />
          <div>
            <p className="text-xs font-bold text-accent-foreground">
              {completedGuides.length} of {guides.length} guides complete
            </p>
            <p className="text-[11px] text-accent-foreground/80">
              Earn your CivIQ badge at 6/6
            </p>
          </div>
        </div>
      </header>

      <ul className="flex-1 space-y-2 overflow-y-auto px-3 pb-24">
        {guides.map((g) => {
          const done = completedGuides.includes(g.id);
          return (
            <li key={g.id}>
              <button
                onClick={() => setSelectedGuideId(g.id)}
                className="flex w-full items-center gap-3 rounded-xl border border-border/60 bg-card p-3 text-left transition hover:border-accent/60 hover:shadow-soft"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-2xl">
                  {g.emoji}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold leading-tight">{g.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground line-clamp-1">
                    {g.description}
                  </p>
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> {g.readMinutes} min · {g.quiz.length} quiz q's
                  </div>
                </div>
                {done && <CheckCircle2 className="h-5 w-5 text-success" />}
              </button>
            </li>
          );
        })}

        {/* Civipedia */}
        <li className="px-1 pt-5">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-accent">
            Civipedia · American Democracy Reference
          </p>
          <div className="grid grid-cols-2 gap-2">
            {civipediaSections.map(({ href, title, desc, icon: Icon }) => (
              <a
                key={href}
                href={href}
                className="rounded-xl border border-border/60 bg-card p-3 transition hover:border-accent/60 hover:shadow-soft"
              >
                <Icon className="h-4 w-4 text-accent" />
                <p className="mt-2 text-[12px] font-semibold leading-tight">{title}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground line-clamp-2">{desc}</p>
              </a>
            ))}
          </div>
        </li>

        {/* Legal */}
        <li className="px-2 pt-4">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Legal
          </p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <a href="/terms" target="_blank" rel="noreferrer" className="underline">Terms of Service</a>
            <a href="/privacy" target="_blank" rel="noreferrer" className="underline">Privacy Policy</a>
          </div>
          <p className="mt-2 text-[10px] text-muted-foreground">
            © 2026 Brillionaire Ventures. CivIQ™ is a trademark of Brillionaire Ventures.
          </p>
        </li>
      </ul>
    </div>
  );
};

const GuideDetail = ({
  guide,
  onBack,
  onComplete,
}: {
  guide: (typeof guides)[number];
  onBack: () => void;
  onComplete: () => void;
}) => {
  const [stage, setStage] = useState<"reading" | "quiz" | "done">("reading");
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);

  const currentQ = guide.quiz[qIndex];

  return (
    <div className="flex h-full flex-col">
      <header className="px-5 pt-12 pb-2">
        <button
          onClick={onBack}
          className="mb-2 inline-flex items-center gap-1 text-xs text-muted-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> All guides
        </button>
        <div className="flex items-center gap-2">
          <span className="text-2xl">{guide.emoji}</span>
          <div>
            <h2 className="font-display text-lg font-bold leading-tight">
              {guide.title}
            </h2>
            <p className="text-[11px] text-muted-foreground">
              {guide.readMinutes} min read · {guide.quiz.length} questions
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 pb-24">
        {stage === "reading" && (
          <div className="space-y-3">
            {guide.sections.map((s) => (
              <div key={s.heading}>
                <h3 className="text-sm font-bold">{s.heading}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
              </div>
            ))}
            <button
              onClick={() => setStage("quiz")}
              className="mt-4 w-full rounded-xl bg-foreground py-3 text-sm font-semibold text-background"
            >
              Take the quiz →
            </button>
          </div>
        )}

        {stage === "quiz" && currentQ && (
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Question {qIndex + 1} of {guide.quiz.length}
            </p>
            <h3 className="mt-1 font-display text-base font-bold leading-snug">
              {currentQ.q}
            </h3>
            <ul className="mt-3 space-y-2">
              {currentQ.options.map((opt, i) => {
                const isPicked = picked === i;
                const isCorrect = i === currentQ.answerIndex;
                const reveal = picked !== null;
                const cls = !reveal
                  ? "border-border bg-card hover:border-accent"
                  : isCorrect
                  ? "border-success bg-success/10 text-success"
                  : isPicked
                  ? "border-destructive bg-destructive/10 text-destructive"
                  : "border-border bg-card opacity-60";
                return (
                  <li key={i}>
                    <button
                      disabled={reveal}
                      onClick={() => {
                        setPicked(i);
                        if (i === currentQ.answerIndex) setCorrect((c) => c + 1);
                      }}
                      className={`w-full rounded-xl border p-3 text-left text-sm transition ${cls}`}
                    >
                      {opt}
                    </button>
                  </li>
                );
              })}
            </ul>

            {picked !== null && (
              <div className="mt-3 rounded-xl bg-muted/60 p-3">
                <p className="text-[12px] leading-snug">{currentQ.explain}</p>
                <button
                  onClick={() => {
                    setPicked(null);
                    if (qIndex + 1 < guide.quiz.length) {
                      setQIndex(qIndex + 1);
                    } else {
                      setStage("done");
                      onComplete();
                    }
                  }}
                  className="mt-3 w-full rounded-xl bg-foreground py-2.5 text-sm font-semibold text-background"
                >
                  {qIndex + 1 < guide.quiz.length ? "Next question" : "Finish"}
                </button>
              </div>
            )}
          </div>
        )}

        {stage === "done" && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gold text-4xl">
              🏛
            </div>
            <h3 className="font-display text-xl font-bold">Nice work!</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              You got {correct} of {guide.quiz.length} correct.
            </p>
            <button
              onClick={onBack}
              className="mt-6 rounded-xl bg-foreground px-5 py-2.5 text-sm font-semibold text-background"
            >
              Back to guides
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
