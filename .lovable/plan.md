## Goal

Make every politician card, photo, name, or badge across the demo app open the **RepIQ modal** through one global entry point, with a registry-based exception system for opt-outs.

## 1. Global modal + registry in `src/demo/DemoContext.tsx`

Add to context:

```ts
export const REPIQ_EXCEPTIONS: string[] = [
  "reaction-bar",
  "track-button",
  "share-button",
  "follow-button",
];

openRepIQ(rep: RepIQRep, opts?: { sourceId?: string }): void
closeRepIQ(): void
activeRep: RepIQRep | null
```

`openRepIQ` checks `if (opts?.sourceId && REPIQ_EXCEPTIONS.includes(opts.sourceId)) return;` before setting `activeRep`. Future features that should opt out push their id into `REPIQ_EXCEPTIONS` — no other code changes required.

## 2. Single mounted modal

Mount **one** `<RepIQModal open={!!activeRep} rep={activeRep} onClose={closeRepIQ} />` at the root of `DemoApp.tsx` (inside `DemoProvider`, alongside `ProfilePanel`). Remove the duplicate `<RepIQModal>` instances and local `activeRep` state from:

- `src/demo/components/MyRepsPanel.tsx`
- `src/demo/components/MembersPanel.tsx`
- `src/demo/screens/TrackScreen.tsx`
- `src/demo/screens/ProfileScreen.tsx`
- `src/demo/screens/HomeScreen.tsx`
- `src/demo/components/SearchOverlay.tsx`
- `src/demo/components/feed-cards/VoteCard.tsx`
- `src/components/votes/VerdictCard.tsx` (when used in demo)

Each call site replaces local `setActiveRep({...})` with `openRepIQ({...})` from `useDemo()`.

## 3. Tap-target audit (open RepIQ everywhere)

Wrap politician photo / name / party badge in these surfaces with a button that calls `openRepIQ`:

- Feed `VoteCard` — sponsor avatar + name
- `RepVotingPattern` rows
- `TrackScreen` rep chips/rows
- `HomeScreen` "Your reps" tiles
- `ProfileScreen` followed-rep avatars
- `SearchOverlay` rep results
- `VerdictCard` sponsor block
- `MyRepsPanel` / `MembersPanel` (already wired — switch to global)

Stop-propagation guards stay on the four current exception controls so a tap on Reaction / Track / Share / Follow inside a card does **not** bubble to the card's `openRepIQ` handler. Implementation: those controls already live in their own buttons; ensure each calls `e.stopPropagation()` and is registered as the same `sourceId` string used in `REPIQ_EXCEPTIONS` (for future-proofing the pattern).

## 4. Frame guarantee

`RepIQModal` already renders via `createPortal` inside the phone frame. No route changes, no `navigate()`. Keep the back arrow + X both wired to `closeRepIQ`. No new colors, no new tokens.

## Files

**Edited**
- `src/demo/DemoContext.tsx` — add `REPIQ_EXCEPTIONS`, `activeRep`, `openRepIQ`, `closeRepIQ`.
- `src/demo/DemoApp.tsx` — mount single `<RepIQModal>`.
- `src/demo/components/MyRepsPanel.tsx`, `MembersPanel.tsx`, `SearchOverlay.tsx`, `feed-cards/VoteCard.tsx`
- `src/demo/screens/TrackScreen.tsx`, `ProfileScreen.tsx`, `HomeScreen.tsx`
- `src/components/votes/VerdictCard.tsx`, `RepVotingPattern.tsx`
- `src/components/votes/ReactionBar.tsx` — add `e.stopPropagation()` on tap handlers (defensive; already isolated buttons).

**No new files. No new colors.**
