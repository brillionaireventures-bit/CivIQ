# Plan: ZIP → Globe → District Flyover

Connect the home ZIP lookup to the existing `/world` globe. On submit, navigate to `/world?zip=XXXXX` and run a guided camera flight to the user's congressional district, highlight the district boundary, and open a reps panel — all reusing existing components and styling.

## Files touched

**New**
- `supabase/functions/district-boundary/index.ts` — Census TIGERweb proxy
- `src/components/world/LocalRepsPanel.tsx` — right/bottom-sheet panel for ZIP reps

**Edited**
- `src/components/FindMyReps.tsx` — add "🌍 View on the Globe" CTA + "go straight to globe" toggle
- `src/civiq-world/components/WorldView.tsx` — read `?zip=`, orchestrate flight + panel + highlight
- `src/civiq-world/components/WorldMap.tsx` — expose `highlightDistrict(geojson)` / `clearDistrictHighlight()` via `onMapReady` ref extension (or a second callback), add pulsing ZIP marker
- `src/lib/ttl.ts` — no change (reuse `CENSUS_DEMOGRAPHICS`, `DISTRICT_OFFICIALS`)
- `supabase/config.toml` — register `district-boundary` with `verify_jwt = false`

No new dependencies, colors, fonts, or env vars.

## Step 1 — Home handoff (`FindMyReps.tsx`)

- After a successful lookup with a resolved district, render a prominent pill button in the results header: `🌍 View on the Globe → /world?zip={zip}` (uses `useNavigate`).
- Add a small toggle above the ZIP form: **"Skip list — open globe"**. When on, `onZipSubmit` navigates to `/world?zip=...` immediately after Zod passes, without calling `fetchRepresentativesByZip`.
- Styling: existing `rounded-full border border-border` pattern, `#1D6FE8` accent for the CTA background, foreground text. No new tokens.

## Step 2 — WorldView reads `?zip=`

In `WorldView.tsx`:
- `const [params] = useSearchParams(); const zip = params.get("zip")`.
- New state: `zipData` (from `fetchLocalData`), `loadingZip`, `boundary` (GeoJSON | null).
- Effect on `zip`: validate `/^\d{5}$/`, call `fetchLocalData(zip)`; on failure toast `"Couldn't find that ZIP"` (sonner) and clear param.
- Effect on `mapReady && zipData`: kick off Step 3 choreography, then fetch boundary (Step 4) and open panel (Step 5).
- Status chip (top-center, under search pill): "Locating your district…" using existing `GLASS` + `BORDER` styles.

## Step 3 — Camera choreography

Extend `WorldMap` `onMapReady` to also expose helpers, or add a sibling `onControlsReady({ flyToDistrict, highlightDistrict, clearHighlight, dropPulseMarker })`. Simplest: keep passing the raw `map` and do the choreography from `WorldView` since it already holds `mapRef`.

Sequence in `WorldView`:
1. `map.flyTo({ center: [geo.lng, geo.lat], zoom: 4, duration: 1600 })`
2. `map.once("moveend", () => map.flyTo({ center, zoom: isMobile ? 7 : 7.5, duration: 1800, curve: 1.4 }))`
3. Set `paused=true` throughout (already threaded via `anyOpen`; also flip when zip flight starts).
4. Drop pulsing DOM marker (Mapbox `new Marker(el)`) at `[geo.lng, geo.lat]`: yellow `#F0D878` ring, CSS keyframe pulse matching the selected-country ring in `WorldMap.tsx`.

## Step 4 — District boundary

**Edge function** `supabase/functions/district-boundary/index.ts`:
- Shared CORS from `_shared/cors.ts`. `OPTIONS` handled.
- Zod: `{ state: z.string().length(2), district: z.string().min(1).max(3) }`.
- Look up state FIPS from a small in-file `STATE_ABBR_TO_FIPS` table.
- Fetch:
  ```
  https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/State_County/MapServer/...
  ```
  Correct layer: `Legislative/MapServer/{layer}` for the 119th Congress CDs, with `where=STATE='{fips}' AND CD119FP='{cd}'`, `outFields=*`, `f=geojson`, `outSR=4326`.
- Return the first `feature` as `{ feature: GeoJSON.Feature }` or `{ feature: null }` on empty.

**Client** in `WorldMap.tsx`:
- Expose `highlightDistrict(feature)` and `clearDistrictHighlight()` via a ref callback fired once the map is ready.
- Source id `district-highlight`. Two layers:
  - Fill: `#1D6FE8` at 12% opacity
  - Line: `#F0D878`, width `1.5`
- Always `removeLayer`/`removeSource` first to swap cleanly.
- Fetch via `smartFetch` with key `district-boundary:${state}-${cd}`, TTL `CENSUS_DEMOGRAPHICS`. Failure → log + skip highlight (flight/panel still run).

## Step 5 — Local reps panel (`LocalRepsPanel.tsx`)

- Reuses `CountryPanelOverlay`/`RepIQCard` visual language (`GLASS`, `BORDER`, `LevelConfig` colors).
- Desktop: right slide-in panel (~360px). Mobile: bottom sheet with drag handle.
- Header: `GA-05 · Atlanta` (state-district from `geo`, city from geocodio result).
- Groups: federal / state / local. House rep whose `district === geo.congressional_district` gets a gold `#F0D878` "YOUR DISTRICT" chip and sorts to the top of the federal group.
- Row click → existing `RepIQModal` / `RepIQCard`.
- Close (×) → `clearDistrictHighlight()`, `map.flyTo({ center: [-98, 39], zoom: 3, duration: 1400 })`, resume rotation (`paused=false`), drop pulse marker, clear `?zip` from URL.

## Step 6 — Intuitive touches

- URL is shareable: `/world?zip=30314` reproduces the full experience on refresh (fetch is cached).
- Invalid ZIP → sonner toast, globe stays in default view, param cleared.
- Mobile: bottom sheet; zoom cap `7`.
- Esc or ocean click closes the panel (extend existing outside-click handler that already closes the country panel).

## Verification

1. Enter `30314` on `/` → click "View on the Globe" → two-stage flight to Atlanta, GA-05 outlined gold, panel shows reps with "YOUR DISTRICT" on the House member.
2. Reload `/world?zip=30314` directly → same result, network shows cache hit.
3. `00000` → toast, no crash, globe interactive.
4. 375px viewport → bottom sheet, district visible above sheet.
5. No new packages, env vars, or design tokens.

## Technical notes

- Register `district-boundary` in `supabase/config.toml` with `verify_jwt = false` (matches the other public proxies).
- Do NOT modify `supabase/functions/mapbox-token/index.ts` — the earlier `MAPBOX_PUBLIC_TOKEN` change is unrelated to this plan.
- All colors used are already in play: `#1D6FE8` (accent), `#F0D878` (gold), `#1E2D45` (border), `#111827` (glass).
- `WorldMap` currently only calls `onMapReady(map)`. To avoid a wider refactor, `WorldView` will attach the district source/layers and pulse marker directly against `mapRef.current`, keeping `WorldMap` changes minimal (just the pulse CSS keyframe if it isn't already there).
