
# Single-Viewport 3D Global Leaders Map

Rebuild the World View as a full-screen 3D Mapbox globe that never unloads, with all features rendered as floating glass panels above it. No route changes. Portability rules (Anthropic API, `VITE_*`/`Deno.env`, standard Supabase functions, no Lovable runtime deps) apply — the uploaded spec's mention of `LOVABLE_API_KEY` in Step 5 is overridden by the existing `country-briefing` + `world-leaders` Anthropic pattern already in place.

## What changes

### 1. Full-viewport globe — `src/civiq-world/components/WorldView.tsx` (rewrite)
- Strip the top bar, side chip rail, and flex-column layout. Root becomes a single `position: relative; width: 100vw; height: 100vh; background: #0A0E1A` container.
- `WorldMap` fills 100% and is the only always-mounted child. Every other UI element is `position: absolute` above it.
- Search moves into a compact floating pill (top-center, glass style).

### 2. Globe upgrades — `src/civiq-world/components/WorldMap.tsx`
- Add `projection: "globe"` and `map.setFog({...})` for the space-dark atmosphere on load.
- Idle auto-rotation: `spinGlobe()` helper on `moveend`; pause when user interacts (`mousedown`, `touchstart`, `wheel`) and when `PanelManager` reports any open panel (prop `paused`).
- Markers unchanged (blue `#1D6FE8` circles, hover scale, hover prefetch preserved).
- Fly-to on country click and on Rep IQ Card open (jurisdiction lookup via `COUNTRY_DATA` centroid; regional leaders reuse country centroid for now).

### 3. Panel system — `src/components/world/PanelManager.tsx` (new)
- Lightweight React context (no new deps). State: `{ country: CountryProfile | null, repLeader: Leader|WorldLeader | null, zipExpanded: boolean }` + actions `openCountry`, `openRep`, `closeRep`, `closeCountry`, `toggleZip`, `closeTop` (Esc handler).
- Provider wraps `WorldView`. Consumers: panels + `WorldMap` (to know when to pause auto-spin).
- Global `keydown` listener for Esc → `closeTop()` (rep first, then country, then zip).

### 4. Country Panel — `src/components/world/CountryPanelOverlay.tsx` (new, wraps existing `CountryLeadersPanel` content)
- Right-anchored, 400px × 100vh, slides in from right (`transform: translateX` + transition).
- Glass style: `background: rgba(17,24,39,0.92)`, `backdrop-filter: blur(12px)`, `1px solid #1E2D45`, rounded-left corners only.
- Tabs: **News | Briefing | Leaders** — News + Briefing panes moved out of the existing `CountryPanel.tsx` (currently in `src/civiq-world/components/CountryPanel.tsx`) into this overlay so nothing full-screen remains.
- Leaders tab reuses `CountryLeadersPanel` markup with tweaks: vertical list, initials avatar circle, party chip, term end, "AI-compiled — verify before citing." footnote (`#8899BB`) when `verified === false`.
- Regional Leaders accordion lazy-loads via existing `fetchRegionalLeaders`.
- Clicking a leader card calls `openRep(leader)`; does NOT close the country panel.
- Close (×) → `closeCountry()`.

### 5. Rep IQ Card overlay — `src/components/world/RepIQCard.tsx` (new)
- Center-left anchored panel, 380px wide, slides up from bottom, glass style, coexists with Country Panel (offset so they don't overlap — Country Panel right, Rep IQ Card lower-left of remaining area).
- Header: initials avatar, name (Playfair 900), title, jurisdiction, party chip, term end.
- Body: 3 key issues; AI bio via existing `enrichLeaderBio` (`country-briefing` mode `bio`, TTL `LEGISLATOR_BIO`); skeleton while loading.
- US-only extras when `leader.countryCode === "US"`: recent votes (existing `congress-api` service), campaign finance summary (`fetchCampaignFinance` via `openfec-proxy`), contact info, "Quiz This Rep" button linking to existing quiz route.
- On open: fly the globe to the country/jurisdiction centroid (subtle, `flyTo` with `duration: 1500`).
- Close (×) or Esc → `closeRep()`, returns focus to Country Panel.

### 6. Zip drill-down bar — `src/components/world/ZipDrillBar.tsx` (new)
- Bottom-anchored bar, full width, 64px collapsed / 320px expanded, glass style.
- Auto-expands when user clicks US on the globe or the "Zip" chip.
- Zip input reuses existing `fetchLocalData` pipeline; results list opens Rep IQ Card on click (with real congress/openstates data).

### 7. Legend / controls chip — bottom-left
- Small stack: zoom in/out, "Reset view" (flies to `[0, 20]`, zoom 1.5), and the existing "● Leaders available" chip.

### 8. Mobile (<768px)
- Country Panel becomes a bottom sheet (50% height, drag handle).
- Rep IQ Card stacks as a second sheet above it.
- Zip bar remains bottom-fixed above both sheets. Detect via existing `useIsMobile` / `use-mobile` hook.

### 9. Data / edge functions
- **No new edge functions.** Reuse `world-leaders`, `country-briefing`, `newsdata-api`, `openstates-api`, `congress-api`, `openfec-proxy`, `geocodio-proxy`, `mapbox-token` — all already on the Anthropic-portable pattern.
- No new tables; caching stays in `smartFetch` → `public.api_cache`.
- Ensure `TTL.WORLD_LEADERS` exists in `src/lib/ttl.ts` (add `WORLD_LEADERS: 4320` if missing).

### 10. Portability guardrails (applied throughout)
- All Supabase access via `import.meta.env.VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (already the case in `src/integrations/supabase/client.ts`).
- All AI calls remain on `https://api.anthropic.com/v1/messages` with `ANTHROPIC_API_KEY` (no `LOVABLE_API_KEY`, no `ai.gateway.lovable.dev`).
- No new packages; Mapbox GL is already installed.
- Design tokens only: `#0A0E1A`, `#111827` (92% opacity), `#1D6FE8`, `#1E2D45`, `#8899BB`, Playfair Display, DM Sans.

## Files touched

Created:
- `src/components/world/PanelManager.tsx`
- `src/components/world/CountryPanelOverlay.tsx`
- `src/components/world/RepIQCard.tsx`
- `src/components/world/ZipDrillBar.tsx`

Rewritten:
- `src/civiq-world/components/WorldView.tsx` (single-viewport shell)
- `src/civiq-world/components/WorldMap.tsx` (globe projection, fog, spin, pause hook, flyTo API exposed via ref)

Adjusted:
- `src/civiq-world/components/CountryPanel.tsx` — News/Briefing panes extracted into the overlay (old component kept only if still referenced elsewhere; otherwise deleted).
- `src/components/world/CountryLeadersPanel.tsx` — accepts an `onLeaderClick` prop; verification footnote styling.
- `src/lib/ttl.ts` — add `WORLD_LEADERS` if absent.

## Verification
1. Globe fills viewport, rotates/zooms; idle auto-spin pauses on drag and while any panel is open.
2. Click France → right panel slides in; globe still draggable on the left.
3. Click a French leader → Rep IQ Card overlays lower-left; bio loads; globe visible; Esc closes only the card.
4. Click US → zip bar expands; `30314` returns real reps; opening one shows real votes + finance.
5. Second visit logs `[cache] hit ...` for `world-leaders:*` keys.
6. Resize to 375px → panels become stacked bottom sheets.
7. `grep -r "lovable.dev\|LOVABLE_API_KEY" src supabase` returns nothing; `.env` only exposes `VITE_*`.
