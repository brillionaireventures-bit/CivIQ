## CivIQ World — full integration (revised, 10 steps)

Two new secrets requested up front (`OPENSTATES_KEY`, `NEWSDATA_KEY`); every other key already exists.

### 1 — Drop in zip files
Copy all 12 source files preserving folder structure. Rename only:
- `src/index.ts` → **`src/civiq-world.ts`** (avoids collision with the Vite entry).
- Skip `.env.example` and `README.md` — secrets live in Lovable Cloud.
- All relative imports inside the copied files stay unchanged.

### 2 — Fonts in `index.html`
Insert the Playfair Display / IBM Plex Mono / IBM Plex Sans `<link>` tags in `<head>` exactly as specified.

### 3 — Routes in `src/App.tsx`
Import `{ WorldView, LocalSearchView } from "@/civiq-world"` and add `/world` + `/local` routes above the catch-all.

### 4 — Eight edge functions
All `verify_jwt = false`, full CORS, Zod input validation, error responses include CORS headers.

| Function | Body | Upstream / notes |
|---|---|---|
| `geocodio-proxy` | `{ zip }` | Geocod.io → `{ lat, lng, state, congressional_district }` |
| `openstates-api` | `{ zip }` | Calls `geocodio-proxy` for lat/lng → OpenStates `v3/people.geo` → also invokes `congress-api` for federal reps → merged `Leader[]` |
| `congress-api` | `{ state }` | **New thin proxy** at `api.data.gov/congress/v3/member` using `API_DATA_GOV_KEY`, returns current House + Senate as `Leader[]`. *(Existing `congress-api` function uses a different surface; this new one matches the brief's contract — I'll keep it backward-compatible by accepting `{ state }` and routing internally.)* |
| `newsdata-api` | `{ country, topics }` | newsdata.io → up to 6 `NewsItem[]` |
| `country-briefing` | `{ country, mode: "briefing"\|"bio", leader? }` | Lovable AI Gateway `google/gemini-2.5-flash` via `LOVABLE_API_KEY`; nonpartisan system prompt; `{ text }` |
| `census-proxy` | `{ zip }` | Census ACS5 → `{ population, median_income, median_age }` |
| `legiscan-proxy` | `{ state, query }` | LegiScan `getSearch` with `LEGISCAN_KEY` → bill title, status, sponsors, last action |
| `voter-info` | `{ address }` | Google Civic `voterinfo` with `GOOGLE_CIVIC_KEY` → polling place, election date, ballot contests |
| `openfec-proxy` | `{ name, state, office }` | Step 8 — FEC `/candidates/search` + `/totals` → `{ total_raised, top_industries[] }` |
| `mapbox-token` | — | One-liner returning `{ token: Deno.env.get("MAPBOX_TOKEN") }` for the globe |

*(Note on existing `congress-api`: it currently has a different signature used elsewhere in the app. I'll either extend it to accept `{ state }` or, safer, leave it untouched and have `openstates-api` call data.gov directly. Confirmation welcome — default plan is to **extend in place** by adding a `{ state }` branch so the brief's name stays exact.)*

### 5 — Rewrite `src/lib/api.ts`
Strip every `fetch("https://…")` and `import.meta.env.VITE_*`. Every public function becomes `smartFetch(cacheKey, () => supabase.functions.invoke(...), TTL.X)` with mock-data fallback on error. Identical return types → zero downstream UI changes.

- `fetchCountryNews(country)` → `newsdata-api`, `TTL.NEWS_BY_COUNTRY`
- `generateCountryBriefing(country)` → `country-briefing` mode `"briefing"`, `TTL.COUNTRY_PROFILE`
- `enrichLeaderBio(leader)` → `country-briefing` mode `"bio"`, `TTL.LEGISLATOR_BIO`
- `fetchLocalLeadersByZip(zip)` → `openstates-api` + parallel `geocodio-proxy` + `census-proxy` + `voter-info`, `TTL.DISTRICT_OFFICIALS` (voter info uses `TTL.VOTE_RECORDS`, census uses `TTL.CENSUS_DEMOGRAPHICS`)
- `fetchBills(state, query)` → `legiscan-proxy`, `TTL.BILL_DETAILS`
- `fetchCampaignFinance(leader)` → `openfec-proxy`, `TTL.CAMPAIGN_FINANCE`

### 6 — Cache layer (`src/lib/`)
Six new files exactly per brief:
- `ttl.ts` — 10 TTL constants in minutes (`NEWS_BY_COUNTRY` 30 … `CENSUS_DEMOGRAPHICS` 129600).
- `cache.ts` — in-memory `Map<string,{data,expiresAt}>`; `getCached<T>` deletes + returns null on expiry.
- `persistentCache.ts` — `localStorage` with `civiq:` prefix, JSON, try/catch wrapped (quota & SSR safe).
- `supabaseCache.ts` — reads/writes `public.api_cache`, filters `expires_at > now()` on read, `upsert` on write.
- `deduplicatedFetch.ts` — in-flight promise Map, cleared in `finally`.
- `smartFetch.ts` — memory → local → db with backfill on hit; logs `[cache] hit (memory|local|db) key=…`; on miss wraps fetcher in `deduplicate(key, …)` and writes all three layers.

### 7 — Mapbox globe
- `bun add mapbox-gl @types/mapbox-gl`.
- New edge function `mapbox-token` (existing `mapbox-static` only returns static image URLs and doesn't expose the raw token).
- Rewrite `src/components/WorldMap.tsx`: fetch token on mount → `mapbox://styles/mapbox/dark-v11` with `projection: 'globe'`; one `Marker` per `COUNTRY_DATA` entry colored by `getStabilityColor(stabilityIndex)`; **hover** → silent `smartFetch` background prefetch of that country's news + briefing; **click** → `onSelectCountry(code)`; selected → `flyTo` + ring highlight. Same props `{ selectedCode, onSelectCountry, hoveredCode? }`.

### 8 — Campaign finance row
- `openfec-proxy` edge function (see Step 4).
- `fetchCampaignFinance(leader)` in `src/lib/api.ts`.
- `CountryPanel.tsx` & `LocalSearchView.tsx`: US officials only → "💰 Funding" row → formatted USD `total_raised` + top 2 industries; skeleton while loading, `—` on error.

### 9 — Database migration
Creates `public.api_cache` with the exact columns, index, `anon`+`authenticated`+`service_role` GRANTs, RLS enabled, and three permissive policies (select/insert/update) — matches the brief's SQL verbatim.

### 10 — Verification
- `/world`: globe renders, Playfair/IBM Plex visible, markers colored by stability.
- Hovering a country triggers a background `smartFetch`; the subsequent click is instant with `[cache] hit (memory)` logged.
- `/local` + US zip → federal reps (data.gov) + state legislators (OpenStates) grouped by level, census row, voter-info row, funding row on US cards.
- LegiScan-driven bills appear in Votes/Congress sections.
- DevTools Network: zero direct calls to newsapi.org, openstates.org, census.gov, open.fec.gov, legiscan.com, googleapis.com/civicinfo, newsdata.io, anthropic.com, geocod.io. All third-party traffic routed through `*.supabase.co/functions/v1/`.
- Console: `[cache] hit (memory|local|db) key=…` on repeat fetches.

### Files

**Created from zip (12):** components, data, types, lib + `src/civiq-world.ts` barrel.
**Created new (16):** 8 edge functions (`geocodio-proxy`, `openstates-api`, `newsdata-api`, `country-briefing`, `census-proxy`, `legiscan-proxy`, `voter-info`, `openfec-proxy`, `mapbox-token`) + 6 cache files in `src/lib/` + 1 migration. *(Existing `congress-api` is extended, not duplicated.)*
**Modified (5):** `index.html`, `src/App.tsx`, `src/components/WorldMap.tsx`, `src/components/CountryPanel.tsx`, `src/components/LocalSearchView.tsx`.
**Packages:** `mapbox-gl`, `@types/mapbox-gl`.

### Secrets requested first
`OPENSTATES_KEY`, `NEWSDATA_KEY` — I'll prompt for these as the first build action; implementation continues once you submit them.