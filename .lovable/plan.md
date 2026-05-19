# CivIQ Unified App — 6-Change Plan

Plan only. No files written, no credits used. Approve and I'll execute in one build pass.

---

## Change 1 — Merge Feed into Unified Demo

**Goal:** One demo experience. No separate `/feed`.

- New tab order in `src/demo/DemoContext.tsx` and `src/demo/TabBar.tsx`:
  `home → feed → discover → track (Votes) → library (→ Civipedia)`
- Create `src/demo/screens/FeedScreen.tsx` that **embeds the existing `FeedApp`** content (post list, composer logic, quizzes) but renders inside the demo shell — no separate provider/route at the page level.
  - Lift `FeedProvider` into `DemoApp` so feed state coexists with `DemoContext`.
  - Strip the inner onboarding gate (already shown at app-level) but keep quiz screens reachable via in-feed links.
- `App.tsx`: keep `/feed` as a redirect to `/demo` for back-compat; remove from primary nav.
- `src/pages/Index.tsx`: delete the **Open CivIQ Feed** button and the **Try the full app demo** button. Replace with one gold CTA → `/demo`:
  ```
  <Button variant="premium-gold">Try CivIQ →</Button>
  ```

## Change 2 — Floating Compose Bubble

- New `src/demo/components/ComposeFAB.tsx`:
  - 56×56 circle, `bg-[#F0A500]`, white `Pencil` icon (lucide), `fixed bottom-6 right-6`, `shadow-lg`, `z-40` (below modals, above tabbar — tabbar will get `z-30`).
  - Hidden when `profileOpen`, `composeOpen`, or any sheet open (read from `DemoContext`).
- New `src/demo/components/ComposeSheet.tsx`:
  - Bottom sheet (shadcn `Sheet side="bottom"`), 280-char textarea, **vote receipt picker** (searchable list from `src/data/civiq.ts` votes), topic-tag input, gold "Post" button.
  - Reuses post-creation logic currently in `src/feed/screens/ComposerScreen.tsx` (extract into `src/feed/composePost.ts` helper).
- Remove Post/Compose entries from `TabBar.tsx` and from `feed/components/Shell.tsx`.
- Mount `<ComposeFAB />` once in `DemoApp.tsx`.

## Change 3 — Rename Library → Civipedia

- **Routes:** `/library/*` → `/civipedia/*` in `App.tsx`. Add 301-style `<Navigate>` redirects from old paths.
- **Files:** rename `src/pages/library/` → `src/pages/civipedia/` and update imports.
- **Component:** `src/demo/screens/LibraryScreen.tsx` → `CivipediaScreen.tsx`.
- **Labels:** TabBar label "Library" → "Civipedia"; "Library Reference" header → "Civipedia Reference".
- **Icon:** keep `Library` lucide icon (already an open-book/encyclopedia glyph) — no globe overlay needed; cheaper, same semantics. Flag in plan in case you'd rather have a custom SVG.
- **Internal links:** grep `/library` across `src/` and replace; update breadcrumbs in `src/components/library/Breadcrumbs.tsx` (rename folder too).
- **SEO:** update `index.html` sitemap hints and any JSON-LD link refs.

## Change 4 — Profile Side Panel (right)

- Replace fullscreen profile takeover in `DemoApp.tsx` with shadcn `Sheet side="right"`, width `80vw` max-w 400px, dark navy bg, **1px gold left border** (`border-l border-[#F0A500]`).
- New `src/demo/components/ProfilePanel.tsx` with three stacked sections:
  1. **Identity** — avatar (initials fallback), display name, `@handle`, Civic Index score + tier badge + progress bar to next tier.
  2. **Navigation** — links: My Profile, My Votes, Tracked Bills, Following, Leaderboard, Notifications (lucide icons User, Vote, Bookmark, Users, Trophy, Bell). Most route to existing screens; stub pages for Tracked Bills / Leaderboard / Notifications with "Coming soon" empty states.
  3. **Settings** — Account, Notification Prefs, Privacy, Help, Terms (→ `/terms`), Sign Out.
- Behavior: tap-outside closes (shadcn default), swipe-right-to-close via existing `SwipeNavigator`.
- Avatar trigger persists top-right on every demo screen — move from per-screen headers into `DemoApp` shell.

## Change 5 — Marketing Homepage Update

In `src/pages/Index.tsx`:
- **Hero headline:** `Democracy in your pocket.`
- **Sub:** `Track your reps. Follow the votes. Post with receipts. Stay informed. Everything a civic citizen needs in one place.`
- **CTA:** single gold `Try CivIQ →` button → `/demo`. Remove the Feed/Demo dual buttons.
- **App preview section** below hero: `<PhoneFrame>` containing a looping screenshot/scroll of the unified feed (reuse existing `PhoneFrame` component; static screenshot acceptable v1, animated scroll v2).
- **Features grid** rewritten to 5 cards matching tabs:
  - Home Feed — Your live civic dashboard
  - CivIQ Feed — Post with real vote receipts
  - Discover — Find and follow your reps
  - Votes — Track every congressional vote
  - Civipedia — Learn how democracy works
- Update JSON-LD `WebApplication` `featureList` to match.

## Change 6 — Final Nav Architecture (enforcement)

After above changes, audit & remove:
- Any Profile/Settings/Post entries from bottom navs (`TabBar.tsx`, `feed/components/Shell.tsx`).
- Any legacy Feed launch buttons outside `/demo`.
- Confirm only: 5 bottom tabs, top-right avatar, bottom-right gold FAB.

---

## Technical notes

**Files created (~6):** `demo/screens/FeedScreen.tsx`, `demo/components/ComposeFAB.tsx`, `demo/components/ComposeSheet.tsx`, `demo/components/ProfilePanel.tsx`, `feed/composePost.ts`, optional stub pages for tracked-bills/leaderboard/notifications.

**Files renamed:** `pages/library/*` → `pages/civipedia/*`, `components/library/*` → `components/civipedia/*`, `demo/screens/LibraryScreen.tsx` → `CivipediaScreen.tsx`.

**Files edited (~15):** `App.tsx`, `pages/Index.tsx`, `demo/DemoApp.tsx`, `demo/DemoContext.tsx`, `demo/TabBar.tsx`, all demo screens that reference Library label/avatar, `feed/FeedApp.tsx` (export embeddable variant), `feed/components/Shell.tsx`, `components/CopyrightFooter.tsx` if it links `/library`, `index.html` JSON-LD.

**No DB changes. No new edge functions. No secrets.**

**Risk / open questions:**
1. Civipedia tab icon — keep lucide `Library` (recommended, free) or commission a custom SVG with globe overlay?
2. Tracked Bills / Leaderboard / Notifications — ship as "Coming soon" stubs in v1, or omit links until built?
3. Old `/feed` URL — redirect to `/demo` (recommended) or keep as deep-link into Feed tab `/demo?tab=feed`?

Reply **go** to execute, or tell me which of the three to adjust.
