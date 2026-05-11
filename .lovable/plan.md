# Feed-First Home Screen — Plan

## Scope clarification (please confirm)

There is currently no "Home" tab in the demo app. The bottom nav today is:
**Feed · Discover · Votes · News · Learn · You**

The "Feed" tab embeds the standalone CivIQ Feed (the social/posting app). The behavior you describe — For You / Votes / News tabs with mixed news + vote + civic-fact cards, top bar with logo/bell/avatar — is a different surface.

**Assumption used in this plan:** Add a new **Home** tab as the *first* item in the demo bottom nav (left of Feed) and make it the default landing tab. The existing Feed, Discover, Votes, News, Learn, You tabs stay untouched. If instead you want this to **replace** Discover (or replace the existing Feed tab), say so and I'll adjust.

Nothing on the marketing landing page (`/`), the standalone `/feed` route, or any other screen will be touched.

---

## What gets built

### 1. New screen: `src/demo/screens/HomeScreen.tsx`

Layout, top to bottom:

**A. Top bar** (sticky)
- Left: CivIQ `<Logo />` (icon + wordmark, existing component)
- Right: notification `Bell` icon button, then circular avatar button (uses the demo user initials/placeholder)
- No visible search input
- Tapping the bell OR a small `Search` icon (added next to the bell) opens a full-screen **SearchOverlay** (see section 4)

**B. Tab strip** (sticky, directly under top bar)
- Three pills/underline tabs: **For You** (default) · **Votes** · **News**
- Twitter-style: tapping switches feed instantly, active tab gets accent underline + bold label
- Local component state (`useState<"foryou"|"votes"|"news">`)

**C. Scrollable feed**
- Vertical list of cards rendered from a single `feedItems` array
- Tab filter: For You = all card types interleaved; Votes = vote cards only; News = news cards only
- **Pull-to-refresh**: simple touch-pull handler on the scroll container that re-shuffles/reloads (visual spinner at top while "loading")
- **Infinite scroll**: `IntersectionObserver` on a sentinel div at the bottom appends the next batch from a generator function

### 2. Three card components (in `src/demo/components/feed-cards/`)

All use existing semantic tokens (`bg-card`, `border-border`, `text-foreground`, `text-muted-foreground`, `text-accent`, `text-secondary`, `text-success`, `text-destructive`). No new colors.

- **`NewsCard.tsx`**
  - Top row: source name + relative time (left), `ExternalLink` icon (right)
  - Bold headline (`font-display`, 2-line clamp)
  - 2-line summary (`text-muted-foreground`, line-clamp-2)
  - Bottom row: category badge (rounded pill, muted bg) + `Share2` icon button
  - Whole card is `<a target="_blank" rel="noopener">` to article URL
  - Data source: existing `news` array from `@/data/civiq`

- **`VoteCard.tsx`**
  - Top row: "VOTE" pill label + date (left)
  - Politician name (with party dot)
  - Large **Yea** / **Nay** badge in party color (uses existing `partyBgClass` / `success`/`destructive` tokens)
  - Bill name (bold) + plain-English description (2 lines)
  - "View Full Vote" ghost button at bottom
  - Tap card → `setTab("track")` + `setSelectedRepId(rep.id)` (existing demo context actions)
  - Data source: existing `votes` + `representatives` from `@/data/civiq`

- **`CivicFactCard.tsx`**
  - Gold accent treatment: `border-accent/40 bg-accent/5`, accent-colored small label "CIVIC FACT"
  - Short fact/statistic (large display number or bold one-liner)
  - One line of CivIQ context (muted)
  - Optional "Take the Quiz" button → `setTab("learn")`
  - Data source: new small static array `civicFacts` defined inline in the screen file (~6 items, e.g. "74% of Americans don't know how their rep voted")

### 3. For You ordering algorithm

In a `buildForYouFeed()` helper inside `HomeScreen.tsx`:

```text
loop until items exhausted:
  1. push next news item (sorted by publishedAt desc)
  2. push next vote item from a rep matching the user's ZIP (fallback: any rep)
  3. push next civic fact (cycles through the small array)
```

User ZIP comes from existing `useDemo()` context if present; otherwise default to `30314` (Atlanta) consistent with current Discover demo. ZIP→rep filtering reuses the `representatives` demo list filtered by `state`/`district` heuristic — no new API calls.

### 4. Search overlay

`src/demo/components/SearchOverlay.tsx` — full-screen modal:
- Triggered by bell **or** search icon in the top bar
- Has a search input (auto-focused), close `X` button
- Searches across `representatives` + `bills` + `news` (existing arrays), shows grouped results
- Close on result tap (and route to relevant screen via `setTab`)
- This is intentionally lightweight — same patterns as existing `DiscoverScreen` search

### 5. Wire into the demo app

- `src/demo/DemoContext.tsx`: extend `DemoTab` union with `"home"`; default `tab` becomes `"home"`
- `src/demo/DemoApp.tsx`: add `{tab === "home" && <HomeScreen />}` branch
- `src/demo/TabBar.tsx`: add `{ id: "home", label: "Home", icon: Home }` as the **first** tab (using `Home` from lucide-react)

---

## What is NOT changing

- Marketing landing page (`src/pages/Index.tsx`) — untouched
- Standalone `/feed` route and the CivIQ Feed app — untouched
- Existing Feed, Discover, Votes (Track), News, Learn, You demo screens — untouched
- Bottom nav styling/behavior — only one tab item appended at the start
- Colors, fonts, design tokens — none added
- Backend, data files, API integrations — none touched

---

## Files added

- `src/demo/screens/HomeScreen.tsx`
- `src/demo/components/feed-cards/NewsCard.tsx`
- `src/demo/components/feed-cards/VoteCard.tsx`
- `src/demo/components/feed-cards/CivicFactCard.tsx`
- `src/demo/components/SearchOverlay.tsx`

## Files edited

- `src/demo/DemoContext.tsx` (add `"home"` to `DemoTab`, default tab)
- `src/demo/DemoApp.tsx` (render `HomeScreen`)
- `src/demo/TabBar.tsx` (insert Home tab first)

---

## Open question

**Where should the new Home tab live?**
- (A) Add as new first tab — bottom nav becomes 7 items (Home · Feed · Discover · Votes · News · Learn · You). Default plan above.
- (B) Replace the existing **Feed** tab (the embedded CivIQ social app moves out of the demo nav).
- (C) Replace **Discover** (since Home subsumes search via the overlay).

If you don't answer, I'll proceed with (A).
