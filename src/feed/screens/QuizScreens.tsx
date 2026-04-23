import { ArrowLeft, Check, X } from "lucide-react";
import { useState } from "react";
import { quizzes } from "../data";
import { useFeed } from "../FeedContext";
import { TopBar, FeedShell } from "../components/Shell";
import { BLUE, CivicIndexBadge, GOLD, INK, MUTED, NAVY_2, NAVY_3 } from "../components/Badges";

export const QuizListScreen = () => {
  const { setActiveQuizId, setScreen, me } = useFeed();
  return (
    <FeedShell>
      <TopBar title="Earn your Civic Index" />
      <div className="px-4 pt-4">
        <div className="rounded-2xl p-4" style={{ background: `${BLUE}14`, border: `1px solid ${BLUE}30` }}>
          <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            How it works
          </p>
          <p className="mt-1 text-[13px]" style={{ color: INK }}>
            Pass a quiz (70%+) → <b>+10 pts</b>. Perfect score → <b>+20 pts</b>. Complete all 5 → <b>+50 bonus</b>.
          </p>
        </div>

        <div className="mt-4 space-y-2">
          {quizzes.map((q) => {
            const done = me.completedQuizIds.includes(q.id);
            const perfect = me.perfectQuizIds.includes(q.id);
            return (
              <button
                key={q.id}
                onClick={() => {
                  setActiveQuizId(q.id);
                  setScreen("quiz");
                }}
                className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition"
                style={{ background: NAVY_2, border: `1px solid ${done ? `${GOLD}40` : `${BLUE}20`}` }}
              >
                <span className="text-2xl">{q.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold" style={{ color: INK }}>{q.title}</p>
                  <p className="text-[11px]" style={{ color: MUTED }}>{q.description}</p>
                </div>
                {perfect ? (
                  <span className="rounded-full px-2 py-1 text-[10px] font-bold" style={{ background: GOLD, color: NAVY_2 }}>
                    ★ Perfect
                  </span>
                ) : done ? (
                  <span className="rounded-full px-2 py-1 text-[10px] font-bold" style={{ background: `${GOLD}30`, color: GOLD }}>
                    ✓ Passed
                  </span>
                ) : (
                  <span className="text-[11px] font-bold" style={{ color: BLUE }}>10 Q →</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </FeedShell>
  );
};

export const QuizScreen = () => {
  const { activeQuizId, setScreen, awardQuizScore, me } = useFeed();
  const quiz = quizzes.find((q) => q.id === activeQuizId);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [result, setResult] = useState<{ points: number; perfect: boolean; allDone: boolean; correctCount: number } | null>(null);

  if (!quiz) {
    return (
      <FeedShell>
        <TopBar title="Quiz" />
        <div className="p-6 text-center" style={{ color: MUTED }}>Quiz not found.</div>
      </FeedShell>
    );
  }

  const total = quiz.questions.length;
  const current = quiz.questions[step];

  const submitAnswer = () => {
    if (picked === null) return;
    const next = [...answers, picked];
    setAnswers(next);
    setPicked(null);
    if (step + 1 >= total) {
      const correct = next.filter((a, i) => a === quiz.questions[i].answerIndex).length;
      const r = awardQuizScore(quiz.id, correct, total);
      setResult({ ...r, correctCount: correct });
      setDone(true);
    } else {
      setStep(step + 1);
    }
  };

  if (done && result) {
    const passed = result.correctCount / total >= 0.7;
    return (
      <FeedShell hideNav>
        <TopBar title={quiz.title} />
        <div className="px-4 pt-6 text-center">
          <div className="text-6xl">{result.perfect ? "⭐" : passed ? "✅" : "📘"}</div>
          <h2 className="mt-3 text-2xl font-bold" style={{ color: INK }}>
            {result.perfect ? "Perfect score!" : passed ? "You passed" : "Keep learning"}
          </h2>
          <p className="mt-1 text-[13px]" style={{ color: MUTED }}>
            {result.correctCount} / {total} correct
          </p>

          <div className="mx-auto mt-6 max-w-xs rounded-2xl p-4" style={{ background: NAVY_2, border: `1px solid ${BLUE}30` }}>
            <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
              Points earned
            </p>
            <p className="mt-1 text-4xl font-bold" style={{ color: GOLD }}>+{result.points}</p>
            {result.allDone && (
              <p className="mt-2 rounded-md py-1 text-[11px] font-bold" style={{ background: `${GOLD}25`, color: GOLD }}>
                🎉 All 5 quizzes complete: +50 bonus
              </p>
            )}
            <p className="mt-3 text-[11px]" style={{ color: MUTED }}>New Civic Index</p>
            <div className="mt-1 flex justify-center">
              <CivicIndexBadge score={me.civicIndex} size="lg" />
            </div>
          </div>

          <div className="mt-6 flex gap-2 px-2">
            <button
              onClick={() => setScreen("quizzes")}
              className="flex-1 rounded-xl py-3 text-[13px] font-bold"
              style={{ background: NAVY_2, color: INK, border: `1px solid ${BLUE}40` }}
            >
              More quizzes
            </button>
            <button
              onClick={() => setScreen("feed")}
              className="flex-1 rounded-xl py-3 text-[13px] font-bold"
              style={{ background: BLUE, color: "#fff" }}
            >
              Back to feed
            </button>
          </div>
        </div>
      </FeedShell>
    );
  }

  return (
    <FeedShell hideNav>
      <TopBar
        title={quiz.title}
        leading={
          <button onClick={() => setScreen("quizzes")} aria-label="Back">
            <ArrowLeft className="h-5 w-5" style={{ color: INK }} />
          </button>
        }
      />

      <div className="px-4 pt-4">
        <div className="flex items-center justify-between text-[11px]" style={{ color: MUTED }}>
          <span>Question {step + 1} of {total}</span>
          <span>{Math.round(((step) / total) * 100)}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full" style={{ background: NAVY_3 }}>
          <div className="h-full transition-all" style={{ width: `${(step / total) * 100}%`, background: GOLD }} />
        </div>

        <h2 className="mt-5 text-[17px] font-semibold leading-snug" style={{ color: INK }}>
          {current.q}
        </h2>

        <div className="mt-4 space-y-2">
          {current.options.map((opt, i) => {
            const sel = picked === i;
            return (
              <button
                key={i}
                onClick={() => setPicked(i)}
                className="w-full rounded-xl px-4 py-3 text-left text-[13px] font-medium transition"
                style={{
                  background: sel ? `${BLUE}30` : NAVY_2,
                  border: `1.5px solid ${sel ? BLUE : `${BLUE}20`}`,
                  color: INK,
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        <button
          onClick={submitAnswer}
          disabled={picked === null}
          className="mt-6 w-full rounded-xl py-3 text-[14px] font-bold transition disabled:opacity-40"
          style={{ background: GOLD, color: NAVY_2 }}
        >
          {step + 1 === total ? "Submit & see score" : "Next →"}
        </button>
      </div>
    </FeedShell>
  );
};
