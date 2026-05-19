# Plan — Nav fixes + Discover/Votes content expansion

Priority order is followed: **Fix 2 (broken back arrow) first**, verify, then Fix 1, 3, 4, and global nav.

---

## PRIORITY FIX — "All representatives" arrow on Votes/Track

**Root cause** (`src/demo/screens/TrackScreen.tsx` line 31–36): the button only calls `setSelectedRepId(null)` but stays on the `track` tab, which immediately falls back to `getRep("r1")` (line 22), so the same detail re-renders and the arrow appears to do nothing.

**Fix:** the button must clear the selected rep AND switch the active tab to `discover`.

```tsx
const { setTab } = useDemo();
onClick={() => { setSelectedRepId(null); setTab("discover"); }}
```

Then verify the four navigation paths the user listed (vote-detail → All Reps, RepIQ → All Reps, vote card back, news back, policy modal close). I will also audit:
- `src/demo/screens/HomeScreen.tsx` vote/news detail "Back" handlers
- `src/demo/components/feed-cards/*` any back/close handlers
- `src/demo/screens/NewsScreen.tsx` article detail back

Any handler that should "exit to a tab list" must both clear local detail state AND `setTab(targetTab)` if the target lives on another tab.

**Stop point:** confirm in the preview the arrow works before proceeding.

---

## FIX 1 — Policy Center exit navigation

### New components
- `src/components/library/LibraryHeaderBar.tsx` — sticky top bar (`sticky top-0 z-40 bg-background/95 backdrop-blur`). Left: gold "← Back to Library" → `/library`. Center: "POLICY CENTER" small caps. Right: Home icon → `/`.
- `src/components/library/Breadcrumbs.tsx` — generic breadcrumb (`Home > Library > Policy Center > {current}`); accepts `items: {label, to?}[]`.
- `src/components/library/FloatingBackButton.tsx` — `position: fixed; bottom: 24px; left: 24px;` circular gold (`bg-[#F0A500]`) appears when `window.scrollY > 300`. Tap → smooth scroll to top (header re-enters viewport).
- `src/components/library/PolicyDetailModal.tsx` — accessible dialog wrapper (top-left "← Back to Policies", top-right "× Close"), Escape closes, ←/→ arrow keys call `onPrev` / `onNext` props.

### Modified
- `src/pages/library/PolicyCenter.tsx` — mount `LibraryHeaderBar`, `Breadcrumbs`, `FloatingBackButton`. Wire policy click to open `PolicyDetailModal` with prev/next from `POLICIES` index. Add `useEffect` keyboard listener at page level for `Esc`/`←`/`→`.

(Sticky header + breadcrumb pattern is reused for all `/library/*` sub-pages — see "General nav improvements" below.)

---

## FIX 3 — Discover tab content layers

File: `src/demo/screens/DiscoverScreen.tsx` (refactor, keep existing search + ZIP + Congress roster logic).

New sub-components (all under `src/demo/components/discover/`):
- `FilterChipsRow.tsx` — horizontal scroll chips (`All · D · R · I · Senate · House · GA · NY · TX · CA · FL`). Multi-select. Active = `bg-[#F0A500] text-black`.
- `SortMenu.tsx` — top-right dropdown: Most Recent Votes / Highest Bipartisan / Lowest Bipartisan / A–Z / State A–Z.
- `FeaturedRail.tsx` — horizontal scroll of compact cards: Most Active This Week, Highest Bipartisan Score, Your Reps (if ZIP saved), Recently In The News.
- `DistrictMapStrip.tsx` — thin strip using existing `mapbox-static` edge function; only renders if user has saved ZIP. Tap → opens that rep's RepIQ.
- `ExpandedRepCard.tsx` — replaces existing list-item card. Rows: photo+name+badges / bipartisan bar + % / latest vote (Yea/Nay + bill) / committee pills / actions (View RepIQ, Follow, Contact).

Logic changes in `DiscoverScreen.tsx`:
- Add `useState` for `activeChips`, `sortKey`, persisted user ZIP (`localStorage.civiq.zip`).
- Existing search input gets the new placeholder "Search by name, state, or issue…" and is wrapped in a 300ms debounce via `useMemo` + `setTimeout` ref.
- Combine chip + sort + search filtering through one memoized pipeline over `allMembers`.
- "Follow" wires to `toggleTrack` from `DemoContext`. "Contact" sets selected rep + `setTab("track")` then a new `contactTabOpen` flag on DemoContext (small addition).

`DemoContext.tsx` add: `userZip / setUserZip`, `contactRequested / setContactRequested`.

---

## FIX 4 — Votes tab content layers

File: `src/demo/screens/HomeScreen.tsx` Votes segment (and any list rendering for Votes feed).

New sub-components under `src/demo/components/votes/`:
- `VoteStatsBar.tsx` — three numbers (Votes This Week / Bills Passed This Month / Bills Failed This Month). Pulls from existing `congress-api` edge function; add helper in `src/data/apiConfig.ts` (`fetchVoteSummary()`).
- `TrendingVotes.tsx` — horizontal scroll, 3 cards labeled with 🔥 + view count (mocked counts now; field added to vote data).
- `CategoryChipsRow.tsx` — `All · Healthcare · Defense · Economy · Education · Immigration · Environment · Housing · Technology · Foreign Policy`.
- `MyRepsChip.tsx` — gold "My Reps" chip rendered as second item; filters by reps matching saved ZIP.
- `TrackedChip.tsx` — chip showing only tracked bills.
- `ViewToggle.tsx` — List vs Timeline toggle.
- `ExpandedVoteCard.tsx` — top row (category badge, date, bill #), bill name (large bold), 2-sentence plain-English summary, rep row (photo, name, party color, large YEA/NAY), bottom row (Pass/Fail badge, tally, Share, **Track This Bill**).
- `TimelineView.tsx` — vertical timeline grouped by date, color coded by category.

Data/state:
- `DemoContext.tsx` add: `trackedBillIds: string[]`, `toggleTrackBill(id)`, `viewMode: "list" | "timeline"`, `setViewMode`.
- New `src/data/votesCategories.ts` mapping bill → category (heuristic from bill subject).
- Notification badge: extend `TabBar.tsx` to read `hasTrackedBillUpdate` from context and render a small dot on Votes tab.

---

## General navigation improvements

- **No dead ends:** every `/library/*` page gets `<LibraryHeaderBar />` + `<Breadcrumbs />`. Sub-pages modified:
  - `src/pages/library/LibraryHome.tsx`
  - `src/pages/library/FoundingDocuments.tsx`
  - `src/pages/library/GovernmentDirectory.tsx`
  - `src/pages/library/GovernmentStructure.tsx`
  - `src/pages/library/PolicyCenter.tsx`
  - `src/pages/library/PresidentsPage.tsx`
  - `src/pages/library/Timeline.tsx`
- **Browser back button:** confirm every page uses `<Link>` / `navigate(path)` (not `navigate(path, { replace: true })`) so history is preserved. Audit pass across `src/pages/**`.
- **Mobile bottom-sheet nav drawer:** new `src/components/MobileNavSheet.tsx` — slide-up sheet triggered by a small handle at the bottom of `/library` and marketing pages, listing all main destinations as large tap targets.
- **Active tab highlight:** update `src/demo/TabBar.tsx` — active tab gets a 2px gold underline and uses the filled lucide variant already wired via `fill-accent/20` (make it fully gold-filled).

---

## Files summary

**New (12):**
- `src/components/library/LibraryHeaderBar.tsx`
- `src/components/library/Breadcrumbs.tsx`
- `src/components/library/FloatingBackButton.tsx`
- `src/components/library/PolicyDetailModal.tsx`
- `src/components/MobileNavSheet.tsx`
- `src/demo/components/discover/FilterChipsRow.tsx`
- `src/demo/components/discover/SortMenu.tsx`
- `src/demo/components/discover/FeaturedRail.tsx`
- `src/demo/components/discover/DistrictMapStrip.tsx`
- `src/demo/components/discover/ExpandedRepCard.tsx`
- `src/demo/components/votes/VoteStatsBar.tsx`
- `src/demo/components/votes/TrendingVotes.tsx`
- `src/demo/components/votes/CategoryChipsRow.tsx`
- `src/demo/components/votes/ExpandedVoteCard.tsx`
- `src/demo/components/votes/TimelineView.tsx`
- `src/demo/components/votes/ViewToggle.tsx`
- `src/data/votesCategories.ts`

**Modified (~13):**
- `src/demo/screens/TrackScreen.tsx` *(priority fix)*
- `src/demo/DemoContext.tsx` (userZip, contactRequested, trackedBillIds, viewMode)
- `src/demo/TabBar.tsx` (gold underline, tracked-bill dot)
- `src/demo/screens/DiscoverScreen.tsx`
- `src/demo/screens/HomeScreen.tsx` (Votes segment)
- `src/demo/screens/NewsScreen.tsx` (audit back handlers)
- `src/demo/components/feed-cards/VoteCard.tsx`, `NewsCard.tsx` (back handlers)
- `src/data/apiConfig.ts` (`fetchVoteSummary`)
- All 7 `src/pages/library/*.tsx` files (mount header + breadcrumbs)

**No changes to:** colors, fonts, design tokens, edge function business logic, Supabase schema. Existing features remain intact.

---

## Verification checklist (post-implementation)

1. Track detail → "All representatives" → Discover tab full list ✅
2. RepIQ detail → "All representatives" → Discover tab full list ✅
3. Vote card → Back → Votes feed ✅
4. News article → Back → News feed ✅
5. Policy modal → Close (button + Esc) → Policy list ✅
6. Browser back works on every `/library/*` route ✅
7. Bottom tab gold underline visible on active tab ✅