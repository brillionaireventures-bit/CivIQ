## Goal

1. Add a **Civipedia** tab to the CivIQ Feed bottom nav, linking to the Library home.
2. In the Demo app's **Learn** tab, keep the daily learning modules and add a Civipedia section (the 6 library cards) on the same screen.
3. Add a new **Feed** tab to the Demo app's bottom navigation that opens the social FeedApp.

No styling system, routes elsewhere, or business logic outside these surfaces will change.

---

## Changes

### 1. Feed bottom nav — add Civipedia tab
**File:** `src/feed/components/Shell.tsx`
- Add a 5th tab between "Quizzes" and "You": `{ id: "civipedia", label: "Civipedia", icon: Library }` (lucide `Library` icon).
- Tapping it navigates the browser to `/library` (use `window.location.href = "/library"` or `<a>` since the Feed app uses its own internal `screen` state, not react-router).
- Keep existing GOLD active styling.

### 2. Demo Learn tab — add Civipedia section
**File:** `src/demo/screens/LearnScreen.tsx`
- Keep the existing "Civic literacy in 5 minutes" header, daily streak banner, and guide list exactly as-is.
- Below the guide list, add a new section:
  - Section header: "Civipedia — American Democracy Reference"
  - Grid of 6 cards (Founding Documents, Government Structure, Presidents, Policy Center, U.S. Timeline, Government Directory) — same data array used in `LibraryHome.tsx`.
  - Each card is a link to its `/library/...` route (uses `<a href>` since DemoApp lives inside the React Router but Learn screen is purely visual; `<a>` is safest and matches Feed pattern).

### 3. Demo bottom nav — add Feed tab
**Files:** `src/demo/DemoContext.tsx`, `src/demo/TabBar.tsx`, `src/demo/DemoApp.tsx`
- Extend `DemoTab` union with `"feed"`.
- Add tab in `TabBar` between "News" and "Learn" (or first position — see open question): `{ id: "feed", label: "Feed", icon: MessagesSquare }`.
- In `DemoApp.tsx`, when `tab === "feed"`, render the `FeedApp` component (`src/feed/FeedApp.tsx`) inside the screen area so the social feed appears in the demo phone shell.

---

## Files modified

- `src/feed/components/Shell.tsx` — add Civipedia tab
- `src/demo/DemoContext.tsx` — add `"feed"` to DemoTab type
- `src/demo/TabBar.tsx` — add Feed tab entry
- `src/demo/DemoApp.tsx` — render FeedApp when feed tab active
- `src/demo/screens/LearnScreen.tsx` — append Civipedia section below guides

No new files, no route changes, no data changes.

---

## Open question

Should the new Demo "Feed" tab replace one of the existing tabs (Discover/Votes/News/Learn/You — 5 tabs already), or become a 6th tab? A 6th tab makes the bar tight on mobile. Default plan: **6 tabs**, but I can swap to replacing "News" if you'd prefer.
