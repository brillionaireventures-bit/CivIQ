import { useState } from "react";
import { ALL_IDENTITY_TAGS, ALL_ISSUES, ALL_VALUES, IssueTopic, PoliticalOutlook } from "../data";
import { useFeed } from "../FeedContext";
import { Avatar, BLUE, CivicIndexBadge, GOLD, INK, MUTED, NAVY, NAVY_2, NAVY_3, OutlookBadge } from "../components/Badges";

type Step = "intro" | "stances" | "values" | "tags" | "preview";

const stanceLabel = { left: "Left", center: "Center", right: "Right" } as const;
const stanceColor = (s: "left" | "center" | "right") =>
  s === "left" ? "#3D90F0" : s === "right" ? "#E0653D" : GOLD;

// Compact 10-question values quiz — answers map to a values bucket.
const valueQuestions: { q: string; options: { label: string; v: PoliticalOutlook["values"] }[] }[] = [
  { q: "Government's role in healthcare?", options: [
    { label: "Universal coverage funded by taxes", v: "Progressive" },
    { label: "Public option alongside private", v: "Center-Left" },
    { label: "Market-driven with subsidies", v: "Center-Right" },
    { label: "Minimal government involvement", v: "Libertarian" },
  ]},
  { q: "Approach to climate change?", options: [
    { label: "Bold government action now", v: "Progressive" },
    { label: "Steady investment in clean energy", v: "Center-Left" },
    { label: "Market incentives over mandates", v: "Center-Right" },
    { label: "Focus on adaptation, not regulation", v: "Conservative" },
  ]},
  { q: "Economic priority?", options: [
    { label: "Reduce inequality", v: "Progressive" },
    { label: "Strengthen the middle class", v: "Center-Left" },
    { label: "Lower taxes & deregulation", v: "Conservative" },
    { label: "Free markets, minimal intervention", v: "Libertarian" },
  ]},
  { q: "On free speech limits?", options: [
    { label: "Strong protections, even unpopular speech", v: "Libertarian" },
    { label: "Protect speech but address harm", v: "Moderate" },
    { label: "Traditional norms matter", v: "Conservative" },
    { label: "Protect marginalized voices", v: "Progressive" },
  ]},
  { q: "Immigration policy?", options: [
    { label: "Pathway to citizenship + reform", v: "Progressive" },
    { label: "Comprehensive bipartisan reform", v: "Moderate" },
    { label: "Border security first", v: "Center-Right" },
    { label: "Strict enforcement", v: "Conservative" },
  ]},
  { q: "Criminal justice reform?", options: [
    { label: "Major systemic overhaul", v: "Progressive" },
    { label: "Targeted reforms, fund alternatives", v: "Center-Left" },
    { label: "Tougher on violent crime", v: "Conservative" },
    { label: "End war on drugs, reduce prison pop", v: "Libertarian" },
  ]},
  { q: "Foreign policy stance?", options: [
    { label: "Diplomacy first, less intervention", v: "Progressive" },
    { label: "Lead alliances like NATO", v: "Center-Left" },
    { label: "Strong defense, project power", v: "Conservative" },
    { label: "America First, fewer commitments", v: "Center-Right" },
  ]},
  { q: "Education funding?", options: [
    { label: "Tuition-free public college", v: "Progressive" },
    { label: "Expand Pell + apprenticeships", v: "Center-Left" },
    { label: "School choice & vouchers", v: "Conservative" },
    { label: "Decentralize to states", v: "Libertarian" },
  ]},
  { q: "Gun policy?", options: [
    { label: "Strong restrictions + assault weapon ban", v: "Progressive" },
    { label: "Universal background checks", v: "Center-Left" },
    { label: "Enforce existing laws", v: "Center-Right" },
    { label: "Strong 2nd Amendment protections", v: "Conservative" },
  ]},
  { q: "Federal vs state power?", options: [
    { label: "Federal action for big problems", v: "Progressive" },
    { label: "Balance between both", v: "Moderate" },
    { label: "States know best", v: "Conservative" },
    { label: "Devolve as much as possible", v: "Libertarian" },
  ]},
];

export const OnboardingScreen = () => {
  const { me, updateMe, updateMyOutlook, setOnboardingDone, setScreen } = useFeed();
  const [step, setStep] = useState<Step>("intro");

  const [stances, setStances] = useState<PoliticalOutlook["stances"]>(me.outlook.stances);
  const [valueAnswers, setValueAnswers] = useState<(PoliticalOutlook["values"] | null)[]>(Array(valueQuestions.length).fill(null));
  const [valuesIdx, setValuesIdx] = useState(0);
  const [tags, setTags] = useState<string[]>(me.outlook.identityTags);
  const [name, setName] = useState(me.displayName === "You" ? "" : me.displayName);

  // Derive values result
  const valueResult: PoliticalOutlook["values"] = (() => {
    const counts: Record<string, number> = {};
    valueAnswers.forEach((v) => v && (counts[v] = (counts[v] || 0) + 1));
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return (sorted[0]?.[0] as PoliticalOutlook["values"]) || "Moderate";
  })();

  // Derive top 2 issues from non-center stances
  const topIssues: [IssueTopic, IssueTopic] = (() => {
    const non = ALL_ISSUES.filter((i) => stances[i] !== "center");
    const fallback: IssueTopic[] = ["Healthcare", "Education"];
    const picks = [...non, ...fallback].slice(0, 2) as [IssueTopic, IssueTopic];
    return picks;
  })();

  const previewOutlook: PoliticalOutlook = {
    values: valueResult,
    topIssues,
    identityTags: tags,
    stances,
  };

  const finish = () => {
    updateMe({
      displayName: name.trim() || "You",
      handle: name.trim() ? `@${name.trim().toLowerCase().replace(/\s+/g, ".")}` : me.handle,
    });
    updateMyOutlook(previewOutlook);
    setOnboardingDone(true);
    setScreen("feed");
  };

  return (
    <div className="flex h-full w-full flex-col" style={{ background: NAVY, color: INK }}>
      {/* Header — also shows current Civic Index per spec */}
      <header className="px-4 py-3 flex-row flex items-center justify-between" style={{ borderBottom: `1px solid ${BLUE}20` }}>
        <p className="text-[10px] font-bold uppercase tracking-widest text-left" style={{ color: GOLD }}>CIVIQ FEED</p>
        <CivicIndexBadge score={me.civicIndex} size="sm" />
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-5">
        {step === "intro" && (
          <div>
            <h2 className="font-display text-2xl font-bold" style={{ color: INK }}>Welcome to CivIQ Feed</h2>
            <p className="mt-2 text-[13px]" style={{ color: MUTED }}>
              A civic social network where every post comes with context. We'll set up your outlook in 4 quick steps.
            </p>

            <div className="mt-6 space-y-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your display name"
                maxLength={32}
                className="w-full rounded-xl p-3 text-[14px] outline-none"
                style={{ background: NAVY_2, color: INK, border: `1px solid ${BLUE}30` }}
              />
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[11px]" style={{ color: MUTED }}>
              <Step n={1} label="Stances" />
              <Step n={2} label="Values" />
              <Step n={3} label="Tags" />
            </div>

            <button
              onClick={() => setStep("stances")}
              className="mt-8 w-full rounded-xl py-3 text-[14px] font-bold"
              style={{ background: GOLD, color: NAVY_2 }}
            >
              Begin →
            </button>
          </div>
        )}

        {step === "stances" && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>Step 1 of 3</p>
            <h2 className="mt-1 font-display text-xl font-bold" style={{ color: INK }}>Where do you stand?</h2>
            <p className="mt-1 text-[12px]" style={{ color: MUTED }}>Pick a position on each issue.</p>

            <div className="mt-4 space-y-3">
              {ALL_ISSUES.map((issue) => (
                <div key={issue}>
                  <p className="mb-1 text-[12px] font-semibold" style={{ color: INK }}>{issue}</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["left", "center", "right"] as const).map((s) => {
                      const active = stances[issue] === s;
                      return (
                        <button
                          key={s}
                          onClick={() => setStances((prev) => ({ ...prev, [issue]: s }))}
                          className="rounded-lg py-1.5 text-[11px] font-bold uppercase"
                          style={{
                            background: active ? `${stanceColor(s)}30` : NAVY_2,
                            color: active ? stanceColor(s) : MUTED,
                            border: `1.5px solid ${active ? stanceColor(s) : "transparent"}`,
                          }}
                        >
                          {stanceLabel[s]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setStep("values")}
              className="mt-6 w-full rounded-xl py-3 text-[14px] font-bold"
              style={{ background: GOLD, color: NAVY_2 }}
            >
              Continue →
            </button>
          </div>
        )}

        {step === "values" && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>Step 2 of 3 · Values quiz</p>
            <div className="mt-1 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold" style={{ color: INK }}>{valuesIdx + 1} / {valueQuestions.length}</h2>
              <span className="text-[11px]" style={{ color: MUTED }}>Pick what fits best</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full" style={{ background: NAVY_3 }}>
              <div className="h-full" style={{ width: `${(valuesIdx / valueQuestions.length) * 100}%`, background: GOLD }} />
            </div>

            <h3 className="mt-5 text-[16px] font-semibold" style={{ color: INK }}>
              {valueQuestions[valuesIdx].q}
            </h3>
            <div className="mt-3 space-y-2">
              {valueQuestions[valuesIdx].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => {
                    const next = [...valueAnswers];
                    next[valuesIdx] = opt.v;
                    setValueAnswers(next);
                    if (valuesIdx + 1 < valueQuestions.length) setValuesIdx(valuesIdx + 1);
                    else setStep("tags");
                  }}
                  className="w-full rounded-xl px-3 py-3 text-left text-[13px] font-medium"
                  style={{ background: NAVY_2, border: `1.5px solid ${BLUE}20`, color: INK }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === "tags" && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>Step 3 of 3</p>
            <h2 className="mt-1 font-display text-xl font-bold" style={{ color: INK }}>Identity tags</h2>
            <p className="mt-1 text-[12px]" style={{ color: MUTED }}>Pick any that describe you (optional).</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {ALL_IDENTITY_TAGS.map((t) => {
                const active = tags.includes(t);
                return (
                  <button
                    key={t}
                    onClick={() => setTags((prev) => active ? prev.filter((x) => x !== t) : [...prev, t])}
                    className="rounded-full px-3 py-1.5 text-[11px] font-semibold"
                    style={{
                      background: active ? BLUE : NAVY_2,
                      color: active ? "#fff" : MUTED,
                      border: `1px solid ${active ? BLUE : `${BLUE}30`}`,
                    }}
                  >
                    {t}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setStep("preview")}
              className="mt-6 w-full rounded-xl py-3 text-[14px] font-bold"
              style={{ background: GOLD, color: NAVY_2 }}
            >
              See my profile →
            </button>
          </div>
        )}

        {step === "preview" && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>Profile preview</p>
            <h2 className="mt-1 font-display text-xl font-bold" style={{ color: INK }}>Looks good?</h2>

            <div className="mt-4 rounded-2xl p-4" style={{ background: NAVY_2, border: `1px solid ${BLUE}30` }}>
              <div className="flex items-center gap-3">
                <Avatar user={{ ...me, displayName: name || "You" }} size={56} />
                <div className="min-w-0">
                  <p className="truncate text-base font-bold" style={{ color: INK }}>{name || "You"}</p>
                  <CivicIndexBadge score={me.civicIndex} size="sm" />
                </div>
              </div>
              <div className="mt-3">
                <OutlookBadge outlook={previewOutlook} />
              </div>
              {tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <span key={t} className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: `${BLUE}20`, color: BLUE }}>
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <p className="mt-4 text-[12px]" style={{ color: MUTED }}>
              💡 Take quizzes after onboarding to grow your Civic Index and rank up tiers.
            </p>

            <button
              onClick={finish}
              className="mt-6 w-full rounded-xl py-3 text-[14px] font-bold"
              style={{ background: GOLD, color: NAVY_2 }}
            >
              Enter the Feed →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const Step = ({ n, label }: { n: number; label: string }) => (
  <div className="rounded-lg py-1.5" style={{ background: NAVY_2 }}>
    <p className="text-[10px] font-bold" style={{ color: GOLD }}>{n}</p>
    <p>{label}</p>
  </div>
);
