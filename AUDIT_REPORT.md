# CivIQ Pre-Launch Audit Report

**Branch:** `audit/civiq-prelaunch-review`  
**Date:** 2026-06-04  
**Auditor:** Claude Code (claude-sonnet-4-6)

---

## Summary

Build is clean (zero TypeScript errors). No service-role keys or Mapbox tokens in the client bundle. The multi-layer cache works correctly for the World/local flow. The main actionable issues are: `.env` tracked by git (fixed in this branch), a direct external fetch bypassing the cache/edge-function layer, a silent key-missing bug in an edge function, a 2.9 MB monolithic JS bundle, and two branding leaks (README and AI gateway).

---

## 1. Security

### FIXED: `.env` was tracked by git
**Severity: Critical**

`.env` was committed to the repo. Contents:
```
VITE_SUPABASE_URL="https://xkikuhhlhddpmbmqlgqe.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGci..."   ← anon key (public by design)
VITE_SUPABASE_PROJECT_ID="xkikuhhlhddpmbmqlgqe"
```
None of these is a service-role key — they are the `anon` (publishable) key, which is safe for clients to hold. **However, the file was in the git history, meaning any future secret added to `.env` would be immediately committed.** That's the real risk.

**Fix applied in this branch:**
- Added `.env`, `.env.*`, and `!.env.example` to `.gitignore`
- Ran `git rm --cached .env` to untrack the file (file itself preserved locally)

**Action required from you:** If you ever rotate these to include anything sensitive (service-role key, external API key), the current git history would need to be purged with `git filter-branch` or BFG. For now the committed values are public-safe, so no immediate history wipe is needed — but rotate if you ever add a secret here.

---

### No hardcoded secrets in client bundle — PASS

Scanned all `src/**/*.{ts,tsx}` for patterns matching API keys, tokens, and `pk.*` prefixes. None found.

- `VITE_SUPABASE_*` are the anon key + project URL — correct, public-safe.
- Mapbox token: **not** in the bundle. `WorldMap.tsx` calls `supabase.functions.invoke("mapbox-token")` at runtime. ✅
- `mapboxStaticUrl()` in `stateGeo.ts` constructs a URL to the `mapbox-static` edge function using `VITE_SUPABASE_PROJECT_ID` — fine, the project ID is not a secret.

---

### No service-role key in VITE_ variables — PASS

No `VITE_SUPABASE_SERVICE_ROLE_KEY` or equivalent found anywhere in `src/`.

---

### All external API calls route through edge functions — MOSTLY PASS, two exceptions

**Exception 1 — `newsService.ts:63` — direct client `fetch()` to `api.zippopotam.us`:**
```ts
const res = await fetch(`https://api.zippopotam.us/us/${zip}`);
```
This is a third-party ZIP geocoder called directly from the browser. No caching, no edge-function proxy, no error boundary in the cache layer. If the service goes down, `getLocalNewsByZip()` returns `{ status: "invalid_zip" }` silently — the UI will just show nothing. **Not a secret leak** (the API is public/keyless), but it is an untracked external dependency that breaks the "all external calls through edge functions" architecture goal.

**Exception 2 — `apiConfig.ts:116` — direct client `fetch()` to `unitedstates.github.io`:**
```ts
const r = await fetch(
  "https://unitedstates.github.io/congress-legislators/legislators-current.json",
);
```
`fetchAllMembers()` hits GitHub Pages directly. This is also keyless/public, so no secret exposure. But it bypasses the edge-function layer and uses a private 24h localStorage cache (not `smartFetch`). Same architectural inconsistency — also not a secret leak.

---

## 2. Edge Functions

Reviewed all 18 functions in `supabase/functions/`.

### CORS — PASS (with inconsistency)

All functions handle `OPTIONS` preflight and return CORS headers. However, there are three different CORS implementations:

| Implementation | Functions |
|---|---|
| `../_shared/cors.ts` (canonical) | `openstates-api`, `newsdata-api`, `geocodio-proxy`, `country-briefing`, `legiscan-proxy`, `census-proxy`, `voter-info` |
| `https://esm.sh/@supabase/supabase-js@2.95.0/cors` | `congress-api`, `mapbox-static`, `openfec-api`, `legiscan-api`, `civic-api` |
| Inline local definition | `rss-feed` — **missing `Access-Control-Allow-Methods`** |

The `rss-feed` inline definition:
```ts
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  // ← no Access-Control-Allow-Methods
};
```
This may cause preflight failures in strict browsers for non-GET requests to `rss-feed`. Worth unifying all functions to use `_shared/cors.ts`.

---

### Secret handling — PASS for graceful errors, one BUG

**`openstates-api`** — returns `{ error: "OPENSTATES_KEY not configured" }` (HTTP 500) when key missing. Callers in `civiq-world/lib/api.ts` catch and return empty leaders array, no UI crash. ✅

**`newsdata-api`** — returns `{ error: "NEWSDATA_KEY not configured" }` (HTTP 500). Caller catches and returns mock news. ✅

**BUG — `fetch-votes-live/index.ts:4`:**
```ts
const API_KEY = Deno.env.get('API_DATA_GOV_KEY')!  // ← non-null assertion at module level
```
The `!` assertion suppresses TypeScript's type error but does nothing at runtime. If `API_DATA_GOV_KEY` is unset, `API_KEY` is `undefined`. The URL then becomes `...&api_key=undefined`, and Congress.gov returns a 403/401, causing a generic `Unexpected token` error rather than a clear `"API_DATA_GOV_KEY not configured"` message. Fix: add a null check at the top of the request handler, same pattern as every other function.

---

### `country-briefing` — Lovable platform dependency (see §8 Branding)

Uses `Deno.env.get("LOVABLE_API_KEY")` and calls `https://ai.gateway.lovable.dev`. Documents in §8.

---

## 3. Caching

### Multi-layer cache architecture — CORRECT where used

`lib/smartFetch.ts` correctly implements the four-layer chain:
1. In-memory (`lib/cache.ts`) — TTL-checked map
2. `localStorage` (`lib/persistentCache.ts`) — `civiq:` prefix, TTL-checked
3. Supabase `api_cache` table (`lib/supabaseCache.ts`) — TTL-checked with `.gt("expires_at",...)`
4. In-flight dedup (`lib/deduplicatedFetch.ts`) — prevents parallel identical requests

`civiq-world/lib/api.ts` uses `smartFetch` with `TTL.*` constants for every call. ✅

---

### Two parallel cache systems — INCONSISTENCY

`src/data/apiConfig.ts` contains a separate `cacheGet` / `cacheSet` pair (lines 264–285) that:
- Is localStorage-only (no memory, no DB layer)
- Uses TTL in **milliseconds** (`ttlMs`, default `ONE_DAY_MS`) vs. `smartFetch`'s **minutes**
- Hardcodes TTLs inline (`cacheSet(cacheKey, bills, 24h)`) rather than reading from `ttl.ts`

This means `Politicians.tsx`, `PoliticianDetail.tsx`, and vote-fetching calls are on a different cache tier than the World view. No bug per se, but inconsistent — data may expire at unexpected times and DB-layer sharing is skipped.

The vote records cache line has a unit inconsistency worth flagging:
```ts
cacheSet(cacheKey, votes, 60 * 60 * 1000); // apiConfig.ts:799
```
`cacheSet` takes `ttlMs` so this is 1 hour in milliseconds — correct. But the argument name `ttlMs` is misleading when everything else in the system uses minutes. Low risk, just confusing.

---

### Uncached direct fetch — `newsService.ts:63`

`getLocalNewsByZip()` calls `api.zippopotam.us` with no caching whatsoever. Every ZIP lookup makes a fresh network request. Wrap in `smartFetch` with `TTL.NEWS_BY_ZIP`.

---

## 4. Console & Build

### Build result — CLEAN with one warning

```
✓ 2245 modules transformed.
✓ built in 6.91s
```

Zero TypeScript compilation errors. Zero Vite transform errors.

**Warning (one):**
```
(!) Some chunks are larger than 500 kB after minification.
dist/assets/index-DAT61VfM.js  2,927.85 kB │ gzip: 828.16 kB
```

The entire app ships as a single 2.9 MB JS bundle (828 KB gzip). No route-based code splitting. On a 4G connection (~10 Mbps), this is ~0.66s transfer alone, plus parse/execute time. For a pitch demo this is tolerable; for production with 52M users it needs fixing. Routes like `/world` (Mapbox GL) and `/civipedia` are loaded by every visitor even if they only hit `/`.

**Two unoptimized images in bundle:**
| File | Size |
|---|---|
| `9f86b32c-b047-4e31-8243-eb5db3d194f6-4GF9wybN.jpg` | 3.18 MB |
| `716dbacf-54ad-455c-9929-174cb1806917-D9Fq9Rnw.jpg` | 2.17 MB |

These are representative photos shipped as static assets. They will add significant load time. Consider WebP conversion and lazy loading.

---

### Runtime console errors — requires manual verification

Cannot run automated console capture without a headless browser session. Routes to check manually (open DevTools → Console tab on each):

| Route | Watch for |
|---|---|
| `/` | Any Supabase init errors, auth errors |
| `/demo` | Any fetch errors on demo data load |
| `/politicians` | `fetchAllMembers` network errors (GitHub Pages) |
| `/politicians/:id` | Congress.gov API errors (key may be unset locally) |
| `/world` | Mapbox token fetch, canvas init errors |
| `/local` | OpenStates key missing (expected 500, verify graceful) |
| `/news` | NewsAPI key errors |

---

## 5. Mobile Responsiveness

Manual visual inspection was performed at desktop (1400px) using the running dev server. The resize API did not reduce the Chrome viewport for screenshots. **Full mobile testing requires the Playwright script** (`audit-screenshots.spec.ts`) or manual DevTools device emulation.

**Known issues from code review:**

**`FindMyReps.tsx` address form grid:**
```tsx
<form className="grid grid-cols-1 gap-2 sm:grid-cols-12">
  ...
  <button ... className="... sm:col-span-2">Find</button>
</form>
```
Below `sm` breakpoint (640px), each field stacks to full width including the ZIP and button — this should work, but the "Find" button stacks below a narrow ZIP field in a way that may look odd. Needs visual check at 390px.

**`WorldMap.tsx` canvas:**
The Mapbox canvas is full-viewport. On mobile, touch handling and marker tap targets need verification — Mapbox GL handles this but interactive markers at 44px tap target minimum should be confirmed.

**Routes to screenshot manually if Playwright won't install:**
See §9 for the complete list.

---

## 6. Loading & Error States

| Component | Loading | Error | Empty |
|---|---|---|---|
| `FindMyReps.tsx` | `Loader2` spinner on button ✅ | `AlertTriangle` with message ✅ | "No representatives matched" ✅ |
| `Politicians.tsx` | Full-page `Loader2` ✅ | `setError(String(e))` — renders error string ✅ | "No members returned." ✅ |
| `PoliticianDetail.tsx` | `loading` state + spinner ✅ | `error` state set to "Member not found." ✅ | N/A |
| `civiq-world/LocalSearchView` | Via `smartFetch` catch → `{ leaders: [] }` | Empty state returned, no crash ✅ | ✅ |
| `WorldMap.tsx` | Mapbox renders asynchronously — **no skeleton/loading UI while token fetches** | Silent (canvas stays blank) — ⚠️ no visible error if `mapbox-token` fails | N/A |

**`WorldMap.tsx` gap:** If `mapbox-token` edge function returns an error, `mapboxgl.accessToken` is never set and the map renders a blank canvas with no feedback to the user. There's no catch on the outer `useEffect`. This needs an error state.

---

## 7. Accessibility

Issues found in code review (not exhaustive — no automated axe scan run):

**`FindMyReps.tsx` — State `<select>` has no `<label>`:**
```tsx
<select value={stateCode} onChange={...} className="...">
  <option value="">State</option>  {/* ← used as a placeholder, not a label */}
  ...
```
Screen readers announce this as "State, combo box" but there's no associated `<label>` element. Add `<label htmlFor="state-select">` or `aria-label="State"`.

**`FindMyReps.tsx` — Mode toggle buttons lack ARIA active state:**
```tsx
<button type="button" onClick={...} className={`... ${mode === "address" ? "bg-foreground text-background" : ...}`}>
  Address (exact)
</button>
```
Visual active state via `bg-foreground` is not communicated to assistive tech. Add `aria-pressed={mode === "address"}`.

**`FindMyReps.tsx` — "Use my location" button has no `aria-label` when loading:**
The spinner icon (`<Loader2>`) replaces the `<Navigation>` icon but the button text stays "Use my location" — fine. But when `geoLoading` is true, adding `aria-busy="true"` would be more correct.

**`WorldMap.tsx` — Map canvas has no accessible alternative:**
```tsx
<div id="map-container" ref={mapContainerRef} className="..." />
```
No `role="img"` or `aria-label` or fallback text for non-visual users.

**Contrast — dark navy theme:**
The app uses `hsl(var(--muted-foreground))` for secondary text on `hsl(var(--background))`. On the dark navy sections specifically, verify text contrast ratio ≥ 4.5:1. The amber `#F5A623` on dark navy `#0D1B2A` passes (~8:1) but lighter grays may not in some contexts. Requires automated axe or manual contrast check.

---

## 8. Branding Leaks

### CONFIRMED: `README.md` is the Lovable default placeholder

```markdown
# Welcome to your Lovable project

TODO: Document your project here
```

This is the auto-generated Lovable README. Anyone who sees the repo (judges, investors, GitHub visitors) sees Lovable branding, not CivIQ. **Replace with a real CivIQ README.**

---

### CONFIRMED: `country-briefing` edge function — Lovable AI gateway dependency

`supabase/functions/country-briefing/index.ts`:
```ts
const key = Deno.env.get("LOVABLE_API_KEY");
...
const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
  headers: { Authorization: `Bearer ${key}` },
  body: JSON.stringify({ model: "google/gemini-2.5-flash", ... }),
});
```

Two issues:
1. **The Supabase secret is named `LOVABLE_API_KEY`** — if a judge or technical reviewer looks at your secret variable names, this reveals you built on Lovable.
2. **All AI calls route through `ai.gateway.lovable.dev`** — this is the Lovable platform's managed AI proxy. If Lovable rate-limits, suspends, or changes the gateway, the `country-briefing` feature silently fails (currently the code returns `{ error: "Rate limited" }` or `{ error: "AI credits exhausted" }`, which the client ignores — so the UI just shows no briefing text). This is a platform dependency that could be embarrassing mid-demo.

**Recommendation (not fixed — leave for your review):** Replace `LOVABLE_API_KEY` with `COUNTRY_BRIEFING_AI_KEY` and point the URL at the Anthropic or Google AI API directly. This removes the Lovable dependency and gives you control over the model.

---

### Minor: Comment in `src/data/apiConfig.ts`

```ts
// The api.data.gov key lives in the backend (Lovable Cloud secret: API_DATA_GOV_KEY)
```

Not user-facing, so no functional impact, but it exposes the platform name in source code.

---

### No Lovable/Vercel branding in user-facing UI — PASS

`index.html` meta tags, OG tags, and JSON-LD are all CivIQ-branded. No platform logos or watermarks found in `src/` components.

---

## 9. Screenshots

The Playwright script is at `audit-screenshots.spec.ts`. It targets `http://localhost:8080` and saves PNGs to `/audit-screenshots/`.

**To run:**
```bash
# Install Playwright if not already present
npx playwright install chromium

# Start dev server first (separate terminal):
npm run dev -- --port 8080

# Run screenshot audit:
npx playwright test audit-screenshots.spec.ts --reporter=list
```

Playwright is not a `devDependency` in this project. The script uses `npx` to install it on demand (~100MB). **If you want to avoid the install**, here are the exact routes to screenshot manually at both 1440px desktop and 390px mobile (DevTools → Device toolbar):

| Route | URL | Notes |
|---|---|---|
| Home / Landing | `/` | Full page scroll |
| Find My Reps (hero widget) | `/` → scroll to address form | Try ZIP lookup |
| Demo / Civic Feed | `/demo` | Full prototype |
| Politicians list | `/politicians` | Wait for member load |
| Politician detail | `/politicians/B001230` (any valid bioguide) | Wait for data |
| News | `/news` | |
| World view | `/world` | Wait for Mapbox canvas |
| Local | `/local` | |
| Civipedia home | `/civipedia` | |
| Terms | `/terms` | |
| Privacy | `/privacy` | |
| 404 | `/this-does-not-exist` | |

---

## Fixes Applied in This Branch

| File | Change |
|---|---|
| `.gitignore` | Added `.env`, `.env.*`, `!.env.example` |
| `.env` | Untracked via `git rm --cached .env` (file preserved locally) |
| `AUDIT_REPORT.md` | This file |
| `audit-screenshots.spec.ts` | Playwright screenshot script (new file) |

---

## Ranked Issue List — Needs Your Review

| # | Severity | Area | Issue |
|---|---|---|---|
| 1 | **Critical (fixed)** | Security | `.env` was tracked by git |
| 2 | **High** | Build | 2.9 MB single JS chunk — no code splitting. Add dynamic `import()` for `/world` (Mapbox ~900KB), `/civipedia`, and demo screens. |
| 3 | **High** | Security/Branding | `country-briefing` edge function routes all AI calls through `ai.gateway.lovable.dev` using `LOVABLE_API_KEY`. Platform dependency; rename secret and redirect to direct AI API. |
| 4 | **High** | Cache/Architecture | `newsService.ts:63` — `getLocalNewsByZip()` calls `api.zippopotam.us` directly from the client with zero caching. Wrap in `smartFetch(TTL.NEWS_BY_ZIP)` or proxy through a new edge function. |
| 5 | **Medium** | Edge Functions | `fetch-votes-live/index.ts:4` — `Deno.env.get('API_DATA_GOV_KEY')!` non-null assertion. If key is missing, silently sends `api_key=undefined` to Congress.gov. Add explicit null check and early return with clear error message. |
| 6 | **Medium** | Branding | `README.md` is the Lovable default "Welcome to your Lovable project". Replace with a real CivIQ README before any public repo or investor link-sharing. |
| 7 | **Medium** | Images | `9f86b32c.jpg` (3.18 MB) and `716dbacf.jpg` (2.17 MB) are unoptimized rep photos in the static bundle. Convert to WebP and add `loading="lazy"`. |
| 8 | **Medium** | Edge Functions | CORS implementation split across three different sources (`_shared/cors.ts`, `esm.sh`, inline). `rss-feed` is missing `Access-Control-Allow-Methods`. Consolidate to `_shared/cors.ts`. |
| 9 | **Medium** | Loading/Error | `WorldMap.tsx` — no loading indicator while Mapbox token fetches; no visible error state if `mapbox-token` edge function fails. Blank canvas gives no feedback. |
| 10 | **Medium** | Cache | `apiConfig.ts` `fetchAllMembers()` calls GitHub Pages directly and uses its own localStorage-only cache (not `smartFetch`). Inconsistent with the rest of the architecture. |
| 11 | **Medium** | Accessibility | `FindMyReps.tsx` state `<select>` has no `<label>`. Mode toggle buttons have no `aria-pressed`. |
| 12 | **Medium** | Cache | `apiConfig.ts` has a parallel `cacheGet`/`cacheSet` system separate from `lib/smartFetch`. Doesn't use `ttl.ts` constants. Consider migrating to `smartFetch`. |
| 13 | **Low** | Accessibility | `WorldMap.tsx` canvas has no `role="img"` or `aria-label`. Not navigable by keyboard or screen reader. |
| 14 | **Low** | Branding | `src/data/apiConfig.ts` comment references "Lovable Cloud secret". Not user-facing but visible in source. |
