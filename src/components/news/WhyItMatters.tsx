import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { billThreadId } from "@/lib/bills";
import { safeWebUrl } from "@/lib/openArticle";
import { trackArticleEvent, type ArticleRef } from "@/services/analyticsService";
import {
  billStatus,
  findVote,
  getArticleContext,
  getMyReps,
  quizFor,
  savedZip,
  saveZip,
  type ArticleBill,
  type BillRollCall,
  type QuizQuestion,
} from "@/services/articleContextService";
import { getComments, postComment } from "@/services/billEngagementService";

// The article reader's palette.
const SURFACE = "#111827";
const BORDER = "#1E2D45";
const ACCENT = "#1D6FE8";
const MUTED = "#8899BB";
const TEXT = "#F9FAFB";
const BODY = "#CBD5E1";
const SERIF = "'Playfair Display', serif";

const day = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

/** Shown only when the story is certainly about one bill. Otherwise there is no section at all. */
export const WhyItMatters = ({ article }: { article: ArticleRef }) => {
  const { data } = useQuery({
    queryKey: ["article-context", article.key],
    queryFn: () => getArticleContext(article.key),
    staleTime: Infinity,
    retry: 1,
  });
  if (!data?.bill) return null;
  const rollCalls = data.rollCalls ?? [];
  const quiz = quizFor(rollCalls);
  return (
    <section aria-labelledby="why-it-matters" className="mt-12 space-y-4">
      <h2 id="why-it-matters" className="text-2xl" style={{ fontFamily: SERIF, fontWeight: 700 }}>
        Why this matters to you
      </h2>
      <BillCard bill={data.bill} />
      {rollCalls.length > 0 && <RepVotes rollCalls={rollCalls} />}
      {quiz.length > 0 && <VoteQuiz questions={quiz} onStart={() => trackArticleEvent("quiz_started_from_article", article)} />}
      <Discussion bill={data.bill} />
    </section>
  );
};

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="rounded-xl p-4" style={{ background: SURFACE, border: `1px solid ${BORDER}` }}>
    <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: MUTED }}>
      {title}
    </h3>
    <div className="mt-3">{children}</div>
  </div>
);

const primary = "rounded-lg px-4 py-2 text-sm font-semibold transition hover:opacity-90 disabled:opacity-50";
const field = "min-w-0 flex-1 rounded-lg px-3 py-2 text-sm";
const fieldStyle = { background: "#0A0E1A", border: `1px solid ${BORDER}`, color: TEXT };

const BillCard = ({ bill }: { bill: ArticleBill }) => {
  const href = safeWebUrl(bill.url);
  const status = billStatus(bill);
  return (
    <Card title="Related bill">
      <p className="text-[17px] font-semibold leading-snug">
        {bill.name ? `${bill.name} (${bill.number})` : bill.number}
      </p>
      {status && (
        <p className="mt-1 text-sm" style={{ color: BODY }}>
          {status}
          {bill.statusDate && ` · ${day(bill.statusDate)}`}
        </p>
      )}
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold"
          style={{ color: ACCENT }}
        >
          View the bill on LegiScan <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      )}
    </Card>
  );
};

const RepVotes = ({ rollCalls }: { rollCalls: BillRollCall[] }) => {
  const [zip, setZip] = useState(savedZip);
  const [draft, setDraft] = useState("");
  const inputId = useId();
  const { data, error, isFetching } = useQuery({
    queryKey: ["my-reps", zip],
    queryFn: () => getMyReps(zip!),
    enabled: !!zip,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{5}$/.test(draft)) return;
    saveZip(draft);
    setZip(draft);
  };

  const votes = (data?.reps ?? []).flatMap((rep) =>
    rollCalls.flatMap((rc) => {
      const found = findVote(rep, rc);
      return found ? [{ rep, rc, vote: found.vote }] : [];
    }),
  );

  return (
    <Card title="How your reps voted">
      {!zip ? (
        <form onSubmit={submit}>
          <label htmlFor={inputId} className="text-sm" style={{ color: BODY }}>
            Enter your ZIP code to see how your members of Congress voted.
          </label>
          <div className="mt-3 flex gap-2">
            <input
              id={inputId}
              value={draft}
              onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 5))}
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="ZIP code"
              className={field}
              style={fieldStyle}
            />
            <button type="submit" disabled={draft.length !== 5} className={primary} style={{ background: ACCENT, color: "#FFFFFF" }}>
              Show votes
            </button>
          </div>
        </form>
      ) : isFetching && !data ? (
        <p role="status" className="text-sm" style={{ color: MUTED }}>
          Finding your reps…
        </p>
      ) : (
        <>
          {votes.length > 0 ? (
            <ul className="space-y-3">
              {votes.map(({ rep, rc, vote }) => (
                <li key={`${rep.name}-${rc.date}`} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight">{rep.name}</p>
                    <p className="mt-0.5 text-xs" style={{ color: MUTED }}>
                      {rep.chamber} · {day(rc.date)} · {rc.passed ? "Passed" : "Failed"} {rc.yea}–{rc.nay}
                    </p>
                  </div>
                  <span
                    className="shrink-0 rounded-full px-3 py-1 text-xs font-bold"
                    style={{ border: `1px solid ${BORDER}`, color: TEXT }}
                  >
                    {/^(yea|yes|aye)$/i.test(vote) ? "Voted yes" : /^(nay|no)$/i.test(vote) ? "Voted no" : "Didn't vote yes or no"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm" style={{ color: BODY }}>
              {error ? "Couldn't look up your reps." : `No recorded vote found for your reps in ZIP ${zip}.`}
            </p>
          )}
          {data?.splitZip && (
            <p className="mt-3 text-xs" style={{ color: MUTED }}>
              ZIP {zip} covers more than one House district, so your House member isn't shown.
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setDraft("");
              setZip(null);
            }}
            className="mt-3 text-sm font-semibold"
            style={{ color: ACCENT }}
          >
            Change ZIP
          </button>
        </>
      )}
    </Card>
  );
};

const VoteQuiz = ({ questions, onStart }: { questions: QuizQuestion[]; onStart: () => void }) => {
  const [step, setStep] = useState(-1); // -1 before the start
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const q = questions[step];

  if (step < 0)
    return (
      <Card title="Quiz This Vote">
        <p className="text-sm" style={{ color: BODY }}>
          {questions.length === 1 ? "One question" : `${questions.length} questions`} from the official roll call.
        </p>
        <button
          type="button"
          onClick={() => {
            onStart();
            setStep(0);
          }}
          className={`mt-3 ${primary}`}
          style={{ background: ACCENT, color: "#FFFFFF" }}
        >
          Start quiz
        </button>
      </Card>
    );

  if (!q)
    return (
      <Card title="Quiz This Vote">
        <p role="status" className="text-[17px] font-semibold">
          You got {score} of {questions.length} right.
        </p>
      </Card>
    );

  return (
    <Card title={`Quiz This Vote · ${step + 1} of ${questions.length}`}>
      <p className="font-semibold leading-snug">{q.question}</p>
      <div className="mt-3 space-y-2">
        {q.options.map((option, i) => {
          const mark = picked === null ? "" : i === q.answer ? "Correct answer" : i === picked ? "Your answer" : "";
          return (
            <button
              key={option}
              type="button"
              disabled={picked !== null}
              onClick={() => {
                setPicked(i);
                if (i === q.answer) setScore((s) => s + 1);
              }}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm"
              style={{ border: `1px solid ${mark === "Correct answer" ? ACCENT : BORDER}`, color: TEXT }}
            >
              {option}
              {mark && (
                <span className="text-xs font-semibold" style={{ color: MUTED }}>
                  {mark}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p role="status" className="text-sm" style={{ color: BODY }}>
            {picked === q.answer ? "Correct." : "Not quite."} {q.explanation}
          </p>
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setStep(step + 1);
            }}
            className={`shrink-0 ${primary}`}
            style={{ background: ACCENT, color: "#FFFFFF" }}
          >
            {step + 1 < questions.length ? "Next" : "Finish"}
          </button>
        </div>
      )}
    </Card>
  );
};

const Discussion = ({ bill }: { bill: ArticleBill }) => {
  const id = billThreadId(bill.number, bill.congress);
  const client = useQueryClient();
  const [draft, setDraft] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const { data: comments = [] } = useQuery({
    queryKey: ["bill-comments", id],
    queryFn: () => getComments(id, 20),
    staleTime: 60 * 1000,
  });

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || state === "sending") return;
    setState("sending");
    const saved = await postComment(id, draft);
    setState(saved ? "idle" : "failed");
    if (!saved) return;
    setDraft("");
    void client.invalidateQueries({ queryKey: ["bill-comments", id] });
  };

  return (
    <Card title="Civic Feed discussion">
      {comments.length > 0 ? (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id}>
              <p className="text-xs" style={{ color: MUTED }}>
                {c.author_name || "Anonymous"} · {day(c.created_at)}
              </p>
              <p className="mt-0.5 whitespace-pre-wrap break-words text-sm" style={{ color: BODY }}>
                {c.body}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm" style={{ color: BODY }}>
          No comments on this bill yet.
        </p>
      )}
      <form onSubmit={send} className="mt-4 flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={2000}
          aria-label="Add a comment"
          placeholder="Add a public comment"
          className={field}
          style={fieldStyle}
        />
        <button type="submit" disabled={!draft.trim() || state === "sending"} className={primary} style={{ background: ACCENT, color: "#FFFFFF" }}>
          Post
        </button>
      </form>
      {state === "failed" && (
        <p role="alert" className="mt-2 text-sm" style={{ color: BODY }}>
          Couldn't post your comment. Try again.
        </p>
      )}
    </Card>
  );
};
