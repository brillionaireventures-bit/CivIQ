## Plan: Compact globe entry in Discover tab

User requested: embed the globe in `/demo` Discover tab above `TopicOfTheDay`, but as a small icon with a globe symbol. Interpretation: a compact tile in the Discover feed that opens the full interactive globe when tapped, rather than a 360 px always-visible map.

### Changes

1. **`src/demo/screens/DiscoverScreen.tsx`**
   - Add a new `GlobalLeadersTile` component above `TopicOfTheDay`.
   - Tile style: small card (`#111827` bg, `#1E2D45` border, rounded-2xl, ~64 px tall), left-aligned `Globe` icon from `lucide-react`, label "Explore global leaders", and right chevron.
   - Clicking the tile opens a full-screen overlay containing the existing `<WorldView />`.

2. **`src/demo/components/discover/GlobalLeadersModal.tsx`** (new file)
   - A full-screen overlay/modal with a close button and keyboard Escape support.
   - Renders `<WorldView />` inside it. Because `WorldView` already sets `height: 100vh`, the overlay gives it a viewport-sized container, so the full globe experience works unchanged.
   - Adds `z-index` stacking so it sits above the demo chrome while open.

3. **No changes needed in**
   - `src/civiq-world/components/WorldView.tsx` — keep `height: 100vh` so the standalone `/world` route and the modal both look full-screen.
   - `src/civiq-world/components/WorldMap.tsx` — unchanged.
   - `src/components/world/PanelManager.tsx` and overlay panels — unchanged; they still handle country/rep/zip state inside the globe.

### Constraints respected
- No new routes, edge functions, or packages.
- Uses existing `lucide-react` icon set.
- Existing `/world` route remains functional and unchanged.
- Mobile-safe: the tile is compact, and the modal gives the full globe its own viewport without fighting the Discover scroll.

### Verification
- Load `/demo` → Discover tab: a "Explore global leaders" tile appears above `TopicOfTheDay`.
- Tap the tile: full-screen globe opens, auto-spins, country markers are clickable, panels open normally.
- Press Escape or tap close: returns to Discover tab.
- Load `/world` directly: full-screen globe still works as before.