# Plan — Swipe & Navigation Layer for CivIQ

A pure presentation-layer addition. No backend, no design-token changes, no existing navigation logic is removed. Everything plugs into the existing `DemoContext` tab state and React Router routes.

---

## 1. New reusable components

### `src/components/SwipeNavigator.tsx`
Wrapper component used by every main + internal-tab screen.

Props:
- `onSwipeLeft?: () => void`
- `onSwipeRight?: () => void`
- `edgeBackOnly?: boolean` — when true, only triggers right-swipe if it started within the first 20px and travelled ≥80px (for detail screens)
- `minDistance?: number` (default 50)
- `children`

Logic:
- `onTouchStart` records `{x, y, time}`
- `onTouchEnd` computes `dx, dy`
- Horizontal only when `Math.abs(dx) > Math.abs(dy)` AND `Math.abs(dx) >= minDistance`
- Triggers slide transition via a CSS class (`animate-slide-in-right` / `animate-slide-in-left`, 250ms) applied to children wrapper

### `src/components/EdgeArrow.tsx`
Small chevron pinned to left or right edge, vertically centered.

Props: `direction: "left" | "right"`, `onClick`, `visible`

Behavior:
- Semi-transparent background (`bg-background/60 backdrop-blur`)
- Always visible for 2s on mount (first visit)
- After 2s: fades out
- Becomes visible again on user interaction (touch/scroll) and fades after 3s of inactivity
- Uses `ChevronLeft` / `ChevronRight` from lucide-react

### `src/components/BackButton.tsx`
Top-left chevron + "Back" label.

Props: `to?: string` (default: `navigate(-1)`), `label?: string`

Style: `text-[#F0A500]` inline (gold), chevron-left icon, small touch target.

### `src/components/SwipeHint.tsx`
First-launch animated hint overlay.

- Reads `localStorage.getItem('civiq.swipeHintSeen')`
- If absent: renders a hand emoji/icon animating right→left across screen + caption "Swipe to navigate between screens"
- Dismisses on tap or after 2s, then sets the localStorage flag

---

## 2. Main-tab swipe wiring

### `src/demo/DemoApp.tsx` (modified)
Wrap `<ScreenSwitcher>` content in `<SwipeNavigator>` driven by tab order:
```
["home", "discover", "track", "news", "library"]
```
- Swipe left → next tab (via `setTab`)
- Swipe right → previous tab
- Render `<EdgeArrow direction="left">` unless tab === "home"
- Render `<EdgeArrow direction="right">` unless tab === "library"
- Apply 250ms slide transition when `tab` changes (track previous tab via ref to choose direction)
- Mount `<SwipeHint />` once on initial Home view

### `src/demo/TabBar.tsx` (modified)
Tap-active-tab-to-scroll-top:
- Each screen registers a scroll container ref via a new context value `registerScrollContainer(tab, ref)` on `DemoContext`
- When user taps a tab button whose id === active tab, call `ref.current?.scrollTo({top:0, behavior:"smooth"})`

### `src/demo/DemoContext.tsx` (modified)
Add `scrollRefs` map + `registerScrollContainer(tab, ref)` + `scrollActiveToTop()`.

---

## 3. Internal-tab swipe wiring

### `src/demo/screens/HomeScreen.tsx` (modified)
- Wrap feed area in a nested `<SwipeNavigator>` that cycles `["foryou", "votes", "news"]`
- Add an animated indicator bar: existing underline span is already present; add `transition-all duration-250` and compute left/width from active tab index so it slides
- Attach the scroll container ref to `DemoContext.registerScrollContainer("home", ref)`

### `src/demo/screens/LibraryScreen.tsx` (modified)
- Wrap section area in nested `<SwipeNavigator>` cycling `["learn","elections","reference","resources"]`
- Animate the existing underline indicator (slide between sections)
- Register scroll container as `"library"`

### `DiscoverScreen`, `TrackScreen`, `NewsScreen` (modified)
- Register their scroll container with `DemoContext`
- Already wrapped at the parent level by `DemoApp` swipe navigator — no internal tab logic needed unless they have internal tabs (check during implementation; if so, add nested `SwipeNavigator` similarly)

---

## 4. Detail / secondary screen back navigation

For each of the following, add `<BackButton />` at the top of the page header AND wrap the page in `<SwipeNavigator edgeBackOnly onSwipeRight={() => navigate(-1)}>`:

- `src/pages/PoliticianDetail.tsx`
- `src/pages/library/FoundingDocuments.tsx`
- `src/pages/library/GovernmentDirectory.tsx`
- `src/pages/library/GovernmentStructure.tsx`
- `src/pages/library/PolicyCenter.tsx`
- `src/pages/library/PresidentsPage.tsx`
- `src/pages/library/LibraryHome.tsx`
- `src/pages/library/Timeline.tsx`
- `src/pages/News.tsx` (article detail mode)
- `src/pages/Politicians.tsx`

Vote-detail and news-article-detail currently render inside the demo as overlays / cards. If a dedicated route doesn't exist, the back button is added to whatever overlay component renders them (will be confirmed during implementation; expected files: feed-card detail modals under `src/demo/components/feed-cards/`).

---

## 5. Animation tokens

`tailwind.config.ts` already defines `slide-in-right` and `slide-out-right` keyframes. Add mirrored `slide-in-left` / `slide-out-left` (250ms) so the transition can play in both directions. No new colors, no font changes.

---

## Files summary

**Created (4):**
- `src/components/SwipeNavigator.tsx`
- `src/components/EdgeArrow.tsx`
- `src/components/BackButton.tsx`
- `src/components/SwipeHint.tsx`

**Modified (demo shell + screens, ~7):**
- `src/demo/DemoApp.tsx`
- `src/demo/DemoContext.tsx`
- `src/demo/TabBar.tsx`
- `src/demo/screens/HomeScreen.tsx`
- `src/demo/screens/LibraryScreen.tsx`
- `src/demo/screens/DiscoverScreen.tsx`
- `src/demo/screens/TrackScreen.tsx`
- `src/demo/screens/NewsScreen.tsx`

**Modified (detail pages, ~10):**
- `src/pages/PoliticianDetail.tsx`
- `src/pages/Politicians.tsx`
- `src/pages/News.tsx`
- `src/pages/library/LibraryHome.tsx`
- `src/pages/library/FoundingDocuments.tsx`
- `src/pages/library/GovernmentDirectory.tsx`
- `src/pages/library/GovernmentStructure.tsx`
- `src/pages/library/PolicyCenter.tsx`
- `src/pages/library/PresidentsPage.tsx`
- `src/pages/library/Timeline.tsx`

**Config (1):**
- `tailwind.config.ts` — add `slide-in-left` / `slide-out-left` keyframes (250ms)

Total: 4 new, ~19 modified. No removals, no design-system changes, no business logic changes.
