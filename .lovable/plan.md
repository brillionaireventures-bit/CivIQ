# Plan — Policy Center breadcrumbs + floating back button

Scope is limited to the two nav affordances requested. No other Policy Center changes.

## New files

### 1. `src/components/library/Breadcrumbs.tsx`
Reusable, accessible breadcrumb trail.

- Props: `items: { label: string; to?: string }[]`
- Renders a `<nav aria-label="Breadcrumb">` with an ordered list.
- Each item with `to` renders as a `<Link>` styled in gold (`text-[#F0A500] hover:underline`); the last/current item renders as plain `text-muted-foreground` with `aria-current="page"`.
- Separator: `›` (chevron char) in `text-muted-foreground`.
- Small text size, sits under the page header.

### 2. `src/components/library/FloatingBackButton.tsx`
Fixed circular gold button, bottom-left.

- `position: fixed; bottom: 24px; left: 24px; z-index: 50`.
- 48px circular, `bg-[#F0A500] text-black shadow-lg`, contains `<ChevronUp />` icon (lucide).
- Internal `useState` `visible`; `useEffect` adds a `scroll` listener (passive) on `window` and toggles visible when `scrollY > 300`.
- onClick: `window.scrollTo({ top: 0, behavior: "smooth" })`.
- Wrapped in a transition: `opacity-0 pointer-events-none` → `opacity-100` when visible.
- `aria-label="Back to top"`.

## Modified files

### `src/pages/library/PolicyCenter.tsx`
- Import the two new components.
- Inside the `container max-w-4xl py-12`, right above the existing `<header>`, render:
  ```tsx
  <Breadcrumbs
    items={[
      { label: "Home", to: "/" },
      { label: "Library", to: "/library" },
      { label: "Policy Center" },
    ]}
  />
  ```
- At the very end of the outer `<div className="min-h-screen …">`, render `<FloatingBackButton />`.

No other changes to PolicyCenter content, data, styles, or fonts.

## Not in scope (deferred)

- `LibraryHeaderBar`, `PolicyDetailModal`, keyboard nav, and the other 6 `/library/*` pages remain as planned but are not touched in this change.

## Files summary

**New (2):**
- `src/components/library/Breadcrumbs.tsx`
- `src/components/library/FloatingBackButton.tsx`

**Modified (1):**
- `src/pages/library/PolicyCenter.tsx`

## Verification

1. Load `/library/policies` — breadcrumb "Home › Library › Policy Center" appears under header; Home and Library are gold links, Policy Center is muted.
2. Click "Library" → navigates to `/library`. Click "Home" → navigates to `/`.
3. Scroll down >300px — gold circular back button fades in bottom-left.
4. Click it → smooth scrolls to top; button fades out once near top again.
5. No layout shift, no impact on existing EO list or archive section.
