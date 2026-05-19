# Plan — Make the Votes Page Addictive (7 Features)

Scope: redesign how votes are presented across the demo app. Frontend-only. No schema or auth changes. New demo data is added to `src/data/civiq.ts` (extension, no breaking changes to existing fields).

---

## Where the Verdict Card lives

Three placements, one shared component:

1. **Home → "Votes" tab feed** — replaces today's compact `VoteCard` rendering when the bill is high-signal (recent + has a tally). The compact card stays available as a fallback.
2. **TrackScreen → "Recent votes"** — each item becomes a Verdict Card with the rep's position highlighted.
3. **A new dedicated `/votes` route inside the demo** is *not* added (keeps demo nav unchanged); the existing Home "Votes" tab becomes the primary surface.

---

## New files

### `src/data/votesEnrichment.ts`
Demo data extensions keyed by `billId`. Pure TS, no network. Exports:

- `tallies: Record<billId, { yea: number; nay: number; chamber: "House" | "Senate"; passThreshold: number }>` — e.g. `b1` → `{ yea: 218, nay: 215, chamber: "House", passThreshold: 218 }`.
- `districtImpact: Record<billId, { headline: string; detail: string; affected: number; district: "GA-5" }>` — plain-English impact sentences.
- `reactions: Record<billId, { outraged: number; disappointed: number; expected: number; approved: number; celebrating: number }>` — starting counts.
- `relatedBills: Record<billId, { billId?: string; title: string; status: "scheduled" | "voted"; note: string }[]>`.
- `campaignPromises: Record<repId, { promise: string; relatedBillIds: string[] }[]>` — used by promise check.
- `dailyDigest: { date: string; items: { billId: string; passed: boolean }[]; alignmentText: string }` — yesterday-in-Congress payload.

### `src/components/votes/VerdictCard.tsx`
The headline-style card from the spec.

Props: `{ vote: Vote; bill: Bill; rep: Representative; variant?: "feed" | "detail"; onOpen?: () => void }`.

Layout:
- Top row: red pulse dot + `JUST VOTED · <relative time>` + chamber chip.
- Big bill title (`font-display`, 2-line clamp).
- 2-line plain-English summary (uses `bill.summary`).
- **Tally bars**: two side-by-side blocks (YEA green, NAY red) with count + percent-width fill bar. Animated width-grow on mount (CSS transition, 600ms ease-out).
- **Verdict badge**: ✓ PASSED (success) / ❌ FAILED (destructive) / ⏳ PENDING (accent), large pill.
- **YOUR REP VOTED** strip: avatar + name + position pill (Yea/Nay/Present styled like `TrackScreen.positionStyle`).
- Footer actions: `See Who Voted` (opens TrackScreen for that rep), `Share` (uses `navigator.share` if available, else copies link via `navigator.clipboard`), `Track` (toggles `trackedRepIds` via `useDemo`).

Uses semantic tokens only (`bg-card`, `text-success`, `text-destructive`, `text-accent`, `border-border`).

### `src/components/votes/DistrictImpactCallout.tsx`
"💡 WHAT THIS MEANT FOR YOU" block. Renders below the Verdict Card when `districtImpact[bill.id]` exists. Uses `bg-accent/10` panel, lightbulb icon, monospaced number for affected count.

### `src/components/votes/RepVotingPattern.tsx`
"📊 NIKEMA WILLIAMS ON EDUCATION" mini-history block.

- Pulls last 5 votes from `getVotesForRep(repId)` filtered by `bill.category`.
- Each row: Yea ✓ / Nay ✗ icon + bill title.
- Bottom stats: "Votes with party: X of N" and "Bipartisan votes: Y of N" — derived from `rep.bipartisanScore` (votes with party = round((1 − score/100) × N)).

### `src/components/votes/ReactionBar.tsx`
Five civic reactions (😤 Outraged / 😔 Disappointed / 😐 Expected / 👍 Approved / 🎉 Celebrating).

- Reads initial counts from `votesEnrichment.reactions[billId]`.
- Local component state (`useState`) for user's selected reaction + optimistic increment. No backend.
- Visual: horizontal flex row of pills, selected one filled with `bg-accent text-accent-foreground` and a subtle pop animation (`scale-105` transition).
- Header: "How do you feel about this vote?" / footer: "Tap to add your reaction".

### `src/components/votes/RippleEffect.tsx`
"🔗 RELATED VOTES" panel. Renders items from `relatedBills[billId]`:
- Scheduled rows show date + `Track this bill` button (toggles a local bookmark state).
- Voted rows show "Voted on <date> · Passed/Failed <tally>" + `See how your rep voted` link (scrolls into list).

### `src/components/votes/PromiseCheck.tsx`
"⚠️ CAMPAIGN PROMISE CHECK" block.

- Reads `campaignPromises[repId]`, finds entries whose `relatedBillIds` includes the current `bill.id`.
- For each match: quotes the promise, shows the rep's actual vote, and renders ✓ Kept Promise / ✗ Broke Promise / — Mixed.
- Aggregate score footer: "Promise tracking score: X of Y kept" — computed across all the rep's promises by joining `relatedBillIds` to `votes`.

### `src/components/votes/DailyDigest.tsx`
"☀️ YESTERDAY IN CONGRESS" sticky card.

- Rendered at the top of the Home "Votes" tab feed.
- Pulls `dailyDigest` from `votesEnrichment`.
- Header: sun icon + formatted date (`new Date(...).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })`).
- Subline: "N votes cast affecting Georgia".
- List rows: ✓/✗ + bill title + PASSED/FAILED chip.
- Footer: "Your reps voted with your interests on X of N bills." + `See Full Breakdown` button (expands the list / scrolls).
- Dismissible for the session via `useState`, remembers via `sessionStorage` (`civiq:digest:dismissed:<date>`).

---

## Modified files

### `src/demo/screens/HomeScreen.tsx`
- Inside the "Votes" branch of `fullList`, render `<DailyDigest />` once at the top.
- Replace `<VoteCard …/>` rendering in the votes feed with a `<VerdictCard …/>` wrapper that also renders, when present:
  - `<DistrictImpactCallout billId={…} />`
  - `<ReactionBar billId={…} />`
- The "For You" interleaved feed continues to use the existing compact `VoteCard` to keep visual rhythm.

### `src/demo/screens/TrackScreen.tsx`
- Replace the inline `Recent votes` `<li>` markup with `<VerdictCard variant="detail" …/>` per vote.
- Below each card, add:
  - `<DistrictImpactCallout billId={vote.billId} />` (only on first card to avoid repetition; or render once per category).
  - `<RepVotingPattern repId={rep.id} category={vote.bill.category} />` — collapsed by default, expand on tap.
  - `<RippleEffect billId={vote.billId} />`
  - `<PromiseCheck repId={rep.id} billId={vote.billId} />`
- No change to header, contact strip, funders, or quick-switch.

### `src/data/civiq.ts`
- Add helper `getBillsByCategoryForRep(repId, category, limit)` used by `RepVotingPattern` (pure function, no data mutation).
- No changes to existing exported shapes.

---

## Verification checklist

1. `/demo` Home → Votes tab: Daily Digest card shows at top, votes render as Verdict Cards with animated tally bars, district impact callout, and reaction bar. Reaction click increments locally.
2. Tap "See Who Voted" on a Verdict Card → opens TrackScreen for that rep.
3. TrackScreen recent votes render as Verdict Cards. Voting Pattern, Ripple Effect, and Promise Check sections appear and read from `votesEnrichment`.
4. Share button uses `navigator.share` on mobile, falls back to clipboard copy + toast.
5. No regressions on Home For You feed, Discover, News, Library.
6. No new colors or fonts; all styling via existing semantic tokens.
7. Build passes; no TypeScript errors.

---

## Not in scope

- Real push notifications (Daily Digest is in-app only).
- Server-persisted reactions (local state only — counts reset on reload).
- Live Congress data integration (uses curated demo data, consistent with rest of app).
- Onboarding flow for capturing the user's actual ZIP/district — uses the already-implied GA-5 default.
