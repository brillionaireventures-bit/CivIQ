# Fix 8 issues on the Votes screen

Scope: `src/demo/screens/TrackScreen.tsx`, `src/demo/components/MyRepsPanel.tsx`, `src/components/votes/ReactionBar.tsx`, plus new helper components. One small DB migration for tracked scheduled votes. No external links. No new colors — reuse `--gold`, `--secondary` (blue), `--accent`, `--destructive`.

---

## 1. "All representatives" arrow returns to list

In `RollCallVotesPanel` the back arrow already calls `setSelectedRepId(null)` but `rep` falls back to `getRep("r1")` (Nikema), so the list never shows. Fix:

- When `selectedRepId === null`, render a `RollCallFeed` view (list of recent bills/votes from `votes_live` + demo `bills`), not the rep profile.
- Rep profile (current detail UI) only renders when `selectedRepId` is set.
- Tapping a vote card or rep chip in the feed sets `selectedRepId` and shows the profile with the back arrow.

## 2. Votes tab default = Roll-Call feed

- Initial state: `selectedRepId = null` → shows the new `RollCallFeed`, not Nikema's profile.
- Remove the `?? getRep("r1")` fallback in `RollCallVotesPanel`.

## 3. "My Reps" tab wired to ZIP

In `MyRepsPanel`:

- On mount, read `localStorage["civiq:my-reps-zip"]`.
  - If present → prefill `q`, auto-fetch via existing `fetchRepresentativesByZip` flow.
  - If absent → render a centered empty state with a single ZIP input + "Find my reps" button (no demo `representatives` list, no `textResults`, no Atlanta hint). Copy: *"Enter your ZIP code to see the federal reps for your district."*
- On successful ZIP fetch, persist ZIP to `localStorage`.
- "Change ZIP" link appears above the results to reset.
- Keep `RepIQModal` integration unchanged.

## 4. Related News — fetch from `news_articles` by category

Replace the `LiveNewsList` placeholder under each vote with a `RelatedNewsForBill` component:

- Query: `news_articles` where `tags && ARRAY[bill.category]` OR `category ilike bill.category`, ordered by `published_at desc`, limit 3.
- Render 2–3 compact cards (thumbnail + headline + source + timeAgo). Tap → in-app modal (reuse `LocalNewsArticleModal`).
- Empty fallback: hide the section entirely (no "no news" text).

## 5. Reaction bar — show all 5 reactions

In `ReactionBar.tsx`:

- Container: `flex flex-nowrap justify-between gap-1` (no scroll, fits on phone width).
- Shrink each pill: `px-1.5 py-1`, icon `text-sm`, label `text-[9px]`, count `text-[9px]`.
- Wrap in `min-w-0 flex-1` so each cell shares width evenly.
- Verify with the 390-px preview width.

## 6. Bipartisan score = animated SVG arc gauge, live

Replace the linear `<div>` bar in `RollCallVotesPanel` with new `<BipartisanGauge value={score} />`:

- SVG semicircle (180°) using `stroke-dasharray` animation on mount (`transition: stroke-dashoffset 800ms ease-out`).
- Color rule: `score < 50` → `hsl(var(--gold))`; `score >= 50` → `hsl(var(--secondary))` (blue token already in palette).
- Center label: large numeric score / 100.
- Live update: subscribe to `votes_live` via Supabase realtime channel for the current rep's `bioguide_id`; on new row, recompute and re-animate the score (simple party-agreement heuristic over last N rows). Reuse existing `useRealtimeFeed` pattern.

## 7. Scheduled vote arrows + Track button

New `ScheduledVotesCarousel` inside the Roll-Call feed:

- Source: pull next ~10 upcoming bills from existing `congress-api` edge function (`bills` endpoint, filter by future date) — fall back to demo `bills` with `status: "Pending"`.
- Layout: horizontally paginated cards with left/right chevron buttons that scroll one card at a time (no auto-advance).
- Each card: bill number, title, scheduled date, "Track" button.
- Tapping **Track**:
  - If signed-out → toast "Sign in to track votes".
  - If signed-in → insert into new `tracked_votes` table; toast `"Tracking {bill.number}"` (sonner). Button flips to "Tracking" (filled).

### DB migration (separate `supabase--migration` call after plan approval)

```
tracked_votes (user_id uuid, bill_id text, scheduled_date timestamptz, created_at timestamptz)
PK (user_id, bill_id); RLS: user_id = auth.uid() for select/insert/delete.
```

## 8. New "Members" tab — all 535 with filters

Add a third segment to the top toggle: **[Roll-Call Votes] [My Reps] [Members]**.

`MembersPanel.tsx`:

- Load full roster via existing `fetchAllMembers()` (currently capped — bump limit param to 535 if needed; verify edge function pagination).
- Filter chips row (multi-select, persisted in component state):
  - **Party** (D / R / I)
  - **State** (dropdown of 50 + DC)
  - **Chamber** (House / Senate)
  - **Score** (bipartisan, slider 0–100; demo reps only have score → for API members, hide chip until score available, otherwise sort by name)
  - **My State** (uses ZIP from item 3's localStorage → resolved state abbr; disabled if no ZIP saved)
- Virtualized list (simple windowing with `react-window` already in deps? if not, plain `slice` paginated 60 at a time with "Load more").
- Tap row → slide-in profile panel (CSS transform, 280ms) showing `RepIQModal` content inline (reuse component, full-screen variant). Back chevron in the slide-in returns to the list — no route change.

---

## Files

**Edit**
- `src/demo/screens/TrackScreen.tsx` — segment toggle gets 3rd option; `RollCallVotesPanel` split into `RollCallFeed` (default) + `RepDetailPanel`; remove Nikema fallback; mount `ScheduledVotesCarousel`; swap `LiveNewsList` for `RelatedNewsForBill`; swap bipartisan bar for `<BipartisanGauge>`.
- `src/demo/components/MyRepsPanel.tsx` — ZIP-first empty state, localStorage persistence, remove demo list when no ZIP.
- `src/components/votes/ReactionBar.tsx` — no-scroll 5-up layout, smaller pills.

**Create**
- `src/components/votes/BipartisanGauge.tsx` — animated SVG arc + realtime subscription.
- `src/components/votes/RelatedNewsForBill.tsx` — Supabase query by tag/category.
- `src/components/votes/ScheduledVotesCarousel.tsx` — paginated cards + Track button.
- `src/demo/components/MembersPanel.tsx` — list, filter chips, slide-in profile.

**Out of scope**
- TabBar (still 5 tabs; Members is a sub-section of Votes per request).
- Auth flow (assume current session; show toast if signed-out).
- No new colors; use existing tokens only.
