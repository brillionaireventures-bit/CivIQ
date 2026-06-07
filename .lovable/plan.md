## Problem
The Votes tab (`/demo` → TrackScreen) cannot scroll because flexbox ancestors prevent the scroll container from shrinking. In CSS flex, a `flex-1` child with `overflow-y-auto` will expand to its content height instead of scrolling unless every ancestor flex container has `min-h-0`.

## Fix
Add `min-h-0` to three wrapper nodes in the flex chain:

1. **`src/demo/DemoApp.tsx`** — tab content wrapper
   - Change `className={cn("h-full w-full", ...)}` to `className={cn("h-full min-h-0 w-full", ...)}`

2. **`src/demo/screens/TrackScreen.tsx`** — outer screen wrapper
   - Change `<div className="flex h-full flex-col">` to `<div className="flex h-full min-h-0 flex-col">`

3. **`src/demo/screens/TrackScreen.tsx`** — scroll containers (two occurrences)
   - RollCallFeed scroll div: change `className="flex-1 space-y-4 overflow-y-auto ..."` to `className="min-h-0 flex-1 space-y-4 overflow-y-auto ..."`
   - RepDetailPanel scroll div: same change

## Verification
- Open `/demo` or home page phone preview
- Switch to Votes tab
- Confirm vertical scrolling works on both Roll-Call Votes and My Reps sections

No business logic changes — pure CSS/layout fix.