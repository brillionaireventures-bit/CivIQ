# Plan: URL audit + 5-tab nav + Home restructure

Three updates, scoped to the demo app (`src/demo/*`) and global metadata. No design tokens or data files change.

---

## Update 1 — Website URL audit

A repo-wide search for `civiqdemo.lovable.app`, `civiforus.com`, and any `*.lovable.app` references in source returned **zero matches**. `index.html` and `CopyrightFooter.tsx` already use the correct domain (or no domain at all). Nothing to replace today.

**Action:** Add `civiqforus.com` in two places where the URL is currently missing but expected by your spec:
- `src/components/CopyrightFooter.tsx` — add `civiqforus.com` next to the © line.
- New Home footer block (see Update 3, Block 6) — small text `civiqforus.com` + © line.

If you know of a specific place still showing `civiqdemo.lovable.app` (e.g. an exported video end card, a PDF, a Figma frame), tell me where and I'll handle it — it's not in the codebase.

**Files edited:** `src/components/CopyrightFooter.tsx`

---

## Update 2 — Consolidate bottom nav to 5 tabs

Current nav (7 tabs): Home · Feed · Discover · Votes · News · Learn · You
Target nav (5 tabs): **Home · Discover · Votes · News · Library**

Dropped tabs and their fates:
- **Feed** (the embedded CivIQ social/posting app) — removed from demo bottom nav. Still reachable at the standalone `/feed` route.
- **Learn** — folded into the new **Library** tab as Section A.
- **You** (Profile) — removed from bottom nav. Profile becomes a top-right avatar action (already present on HomeScreen header) that opens the existing `ProfileScreen` as an overlay/modal.

### New Library tab (`src/demo/screens/LibraryScreen.tsx`)

Single scrollable screen with a sticky sub-tab strip (4 sections):

- **A. Learn** — reuses the existing daily-guide list + quiz flow from `LearnScreen.tsx` (the section will import and render the guide list directly; the `civipediaSections` grid is removed from Learn since it now lives under Section C).
- **B. Elections** — new section. TurboVote iframe embed (`https://turbovote.org`), election countdown card (static demo data: next election date, registration deadline, early voting window, polling place finder link to `https://www.vote.gov/`), and link cards to vote.gov.
- **C. Library Reference** — the 6-card grid currently inside LearnScreen (`/library/documents`, `/structure`, `/presidents`, `/policies`, `/timeline`, `/directory`). These remain `react-router` links to existing `/library/*` pages.
- **D. Resources** — new section. External link list: vote.gov, Congress.gov, FactCheck.org, Ballotpedia, GovTrack, OpenSecrets, PolitiFact. Each row: site name, one-line description, `ExternalLink` icon, opens in new tab.

### Tab bar changes

`src/demo/TabBar.tsx`:
- New tabs array: `Home (Home) · Discover (Compass) · Votes (Vote) · News (Newspaper) · Library (Library)`.
- Remove `feed`, `learn`, `profile` entries.

`src/demo/DemoContext.tsx`:
- `DemoTab` becomes `"home" | "discover" | "track" | "news" | "library"`.
- Keep `profile` reachable via `setTab("profile")`-style state OR convert profile to a local overlay state on HomeScreen (cleaner). I'll use a local `profileOpen` state on HomeScreen rather than a tab id, and drop `profile` from `DemoTab`.

`src/demo/DemoApp.tsx`:
- Switch table renders: home, discover, track, news, library.
- Remove the `feed` and `learn` branches; remove the `profile` branch (replaced by HomeScreen overlay).

### Cross-screen "back to home" guarantee

Every secondary screen already either lives in a tab (no nav needed) or has internal back state. Verify and add a small back button on the LibraryScreen sub-section detail views if any are pushed.

**Files added:** `src/demo/screens/LibraryScreen.tsx`
**Files edited:** `src/demo/TabBar.tsx`, `src/demo/DemoContext.tsx`, `src/demo/DemoApp.tsx`, `src/demo/screens/LearnScreen.tsx` (export guide-list sub-component for reuse; remove civipedia grid from inside it)

---

## Update 3 — Restructure Home screen to video-script flow

Rewrite `src/demo/screens/HomeScreen.tsx` into the six blocks below, top to bottom. Existing card components (`NewsCard`, `VoteCard`, `CivicFactCard`) and the `SearchOverlay` are kept and reused.

```text
┌──────────────────────────────────────────┐
│ BLOCK 1  Header                          │
│  CivIQ logo (L)         🔔 bell (R)      │
│  "Track your reps. Stay informed.        │
│   Take action."                          │
├──────────────────────────────────────────┤
│ BLOCK 2  Find My Representatives         │
│  [ Enter your ZIP code      ] [ Find ]   │
│  → after submit: Federal / State / Local │
├──────────────────────────────────────────┤
│ BLOCK 3  Tabs                            │
│  [ For You ] [ Votes ] [ News ]          │
├──────────────────────────────────────────┤
│ BLOCK 4  Mixed Feed (rotation)           │
│  NewsCard → VoteCard → CivicFactCard …   │
├──────────────────────────────────────────┤
│ BLOCK 5  Stats strip                     │
│  [Bills]   [Votes Tracked]  [Members]    │
├──────────────────────────────────────────┤
│ BLOCK 6  Footer                          │
│  civiqforus.com                          │
│  © 2026 Brillionaire Ventures            │
└──────────────────────────────────────────┘
```

### Block-by-block detail

- **Block 1 — Header.** Logo left, bell icon right (opens `SearchOverlay`/notifications). Tagline `<p>` directly under the logo using existing muted-foreground text style. Profile avatar moves to a small button next to the bell (opens `ProfileScreen` as a sheet/modal since it's no longer a tab). Sticky.
- **Block 2 — Find My Reps.** Reuse the existing `FindMyReps` component from `src/components/FindMyReps.tsx`. Wrap in a `bg-card` rounded panel. Gold "Find" button uses the existing `accent` token. Results render directly below in Federal / State / Local groups (already implemented in that component). Each rep card taps through to `setSelectedRepId(...)` + `setTab("discover")` to open the RepIQ profile.
- **Block 3 — Tabs.** Three pill/underline tabs (`For You` default, `Votes`, `News`) — same UI pattern as current HomeScreen, kept inline (not sticky now, since the page is one long scroll with Blocks 5 + 6 below the feed).
- **Block 4 — Mixed Feed.** Same interleaving algorithm already in HomeScreen: news (sorted recent first) → vote (GA-prioritized) → civic fact → repeat. `Votes` tab filters to vote cards only; `News` tab to news cards only. Vote card tap → opens RepIQ profile via `setSelectedRepId` + `setTab("discover")`. News card tap → opens article URL in new tab.
  - Drop the current pull-to-refresh + infinite scroll on this page, since Blocks 5 + 6 must remain reachable. Replace with a fixed page-size list (e.g. 20 items) + "Load more" button to keep footer reachable. Alternative: keep infinite scroll and move Blocks 5 + 6 *above* the feed — let me know your preference; default plan uses **Load more**.
- **Block 5 — Stats strip.** Three small `bg-card` stat cards in a row: `Bills This Session` (count from `bills` array), `Votes Tracked` (count from `votes`), `Members in Congress` (535 hard-coded or from `representatives.length`). Reuses existing typography tokens.
- **Block 6 — Footer.** Small muted text: `civiqforus.com` and `© 2026 Brillionaire Ventures`. No links needed; this is just brand chrome.

### What stays the same on Home

- All existing colors, fonts, semantic tokens (navy `#0A0E1A` bg, blue `#1D6FE8` primary, gold `#F0A500` accent).
- `SearchOverlay` component, all three feed card components, the For You algorithm.
- Tap targets on vote/politician cards continue routing to `DiscoverScreen` with `selectedRepId` set so RepIQ profile opens.

**Files edited:** `src/demo/screens/HomeScreen.tsx`

---

## Complete file change list

**Added (1):**
- `src/demo/screens/LibraryScreen.tsx`

**Edited (6):**
- `src/components/CopyrightFooter.tsx` — add `civiqforus.com`
- `src/demo/TabBar.tsx` — 5 tabs only
- `src/demo/DemoContext.tsx` — narrow `DemoTab`, drop `feed`/`learn`/`profile`
- `src/demo/DemoApp.tsx` — render new tab set; profile becomes overlay on Home
- `src/demo/screens/LearnScreen.tsx` — split out guide list for reuse in Library Section A
- `src/demo/screens/HomeScreen.tsx` — rewrite to 6-block video-script layout

**Untouched:** all `/library/*` pages, `DiscoverScreen`, `TrackScreen`, `NewsScreen`, `ProfileScreen`, the standalone `/feed` app, marketing landing page, design tokens, data files, edge functions.

---

## One decision needed

For Block 4 on Home, do you want **(a)** infinite scroll with Blocks 5+6 moved above the feed, or **(b)** finite list with a "Load more" button so Stats + Footer stay below the feed as you specified? Default if no answer: **(b)**.
