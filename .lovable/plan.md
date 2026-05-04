
## Context check before we wire anything up

A few things from your spec don't match this project — calling them out so you can decide before I build:

1. **This is a React (Vite) web app, not React Native.** Components are `.tsx`, routing is `react-router-dom`, styling is Tailwind. I'll wire the data layer the same way conceptually, but files will be `.ts`/`.tsx`, env vars must be `VITE_*` prefixed to reach the browser, and there's no `localStorage` 24h cache built into RN's AsyncStorage — I'll use `localStorage` directly.

2. **Screens that exist vs. screens in your spec:**
   - Exist as routes: `/` (Index/Home), `/politicians`, `/politicians/:bioguideId`, `/news`, `/feed`, `/demo`
   - **Do not exist:** dedicated `Learn` and `Resources` pages (there are demo-only `LearnScreen` / `ProfileScreen` inside `src/demo/`, not real routes)
   - I'll wire Home, Politicians, Politician Detail, News. I won't invent Learn/Resources screens.

3. **API keys must NOT live in the frontend.** Putting `CONGRESS_KEY`, `OPENFEC_KEY`, `NEWSAPI_KEY`, `LEGISCAN_KEY`, `CENSUS_KEY`, `GOOGLE_CIVIC_KEY` into `process.env` / `import.meta.env` exposes them to every visitor of your published site (`civiqdemo.lovable.app`). NewsAPI and LegiScan will get your key revoked for this. The project already proxies Congress via a Lovable Cloud edge function (`congress-api`) — I'll extend that pattern for every keyed API. **Mapbox public tokens** (`pk.*`) are designed to be public, so that one can stay client-side.
   - Result: instead of one `apiConfig.js` holding raw keys, secrets live in Lovable Cloud and `src/data/apiConfig.ts` calls edge-function proxies. You'll paste your keys into Lovable Cloud secrets (I'll prompt you), not into a `.env` file.

4. **`.env` / `.gitignore`:** Lovable's `.env` is auto-managed and only holds Supabase publishable values; I can't add secret keys there or edit `.gitignore` meaningfully. Build secrets / runtime secrets are managed through Lovable Cloud, not a checked-in file. I'll skip the `.env` / `.env.example` step and use Cloud secrets instead.

5. **No UI/styling changes** — confirmed, data layer only. Existing fallback to sample data + "Showing cached data" banner pattern will be added everywhere.

---

## Plan

### Secrets (Lovable Cloud, not frontend)
Add via `add_secret` after you approve:
- `CONGRESS_API_KEY` *(already set as `API_DATA_GOV_KEY` — reuse it)*
- `GOOGLE_CIVIC_KEY`
- `CENSUS_KEY`
- `LEGISCAN_KEY`
- `OPENFEC_KEY`
- `NEWSAPI_KEY`
- `VITE_MAPBOX_PUBLIC_TOKEN` *(public pk token, safe in frontend `.env`)*

### Edge functions (new / extended)
- `congress-api` (extend): add `bill-summaries` endpoint → `/bill/{congress}/{type}/{number}/summaries`
- `civic-api` (new): proxies Google Civic `representatives?address=…`
- `census-api` (new): proxies ACS 2023 calls for state OR congressional district
- `legiscan-api` (new): proxies `getMasterList` and `getRollCall`
- `openfec-api` (new): proxies `/candidate/{id}/totals/`
- `news-api` (new): proxies NewsAPI top-headlines (key never sent to browser)
- `rss-feed` (existing): already covers Reuters/NPR/PBS/Hill/Congress.gov — reused for News screen, no rss2json needed

All proxies follow the existing `congress-api` pattern: endpoint whitelist, CORS headers, pass-through JSON, key injected server-side.

### Frontend data layer — `src/data/apiConfig.ts` (extend existing file)
Add typed wrappers, all going through edge functions:
- `fetchBillSummary(congress, billType, billNumber)`
- `fetchRepresentativesByZip(zip)` → `{ federal, state, local }`
- `fetchDistrictDemographics(stateCode, district?)` → `{ medianIncome, povertyCount, population }`
- `fetchLegiScanMasterList()` + `fetchRollCall(id)` with **24h `localStorage` cache** keyed by id+hash
- `fetchCandidateFinance(candidateId)` → `{ totalRaised, totalSpent, topCategory }`
- `fetchPoliticalNews()` → NewsAPI items, normalized to same shape as RSS items
- `mapboxStaticUrl(lng, lat, zoom)` using `import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN`
- Small helpers: `stateCapitalCoords(stateCode)`, `districtCenterCoords(stateCode, district)` (static lookup table — Census TIGER lookups would need another service)

Shared utility: `withFallback(fetcher, sampleData, apiName)` that handles loading/error/console-log/`usingFallback` flag so every screen gets the “Showing cached data” banner uniformly.

### Screen wiring (no visual changes)
- **Home (`src/pages/Index.tsx`)**: add a "Find My Representatives" zip input *(this is a new control — your spec asks for it; if you want zero UI additions, say so and I'll skip)*. Results grouped Federal / State / Local. Federal cards link to `/politicians/:bioguideId` when a bioguideId can be resolved (Civic API returns it on `officials[].channels`/`urls` sometimes; otherwise we match by name+state against the cached members list).
- **Politicians (`src/pages/Politicians.tsx`)**: already live — no change.
- **PoliticianDetail (`src/pages/PoliticianDetail.tsx`)**:
  - Mapbox static map at top of overview
  - "About This District" card (Census, with source note)
  - "Campaign Finance" card replaces `SAMPLE_FUNDERS` (with FEC source note); falls back to sample if no candidateId match
  - Vote cards: enrich each sponsored bill with `fetchBillSummary` plain-language text
  - LegiScan roll-call data merged into Votes section, cached 24h
- **News (`src/pages/News.tsx`)**: add NewsAPI source alongside existing RSS feeds, `Promise.all`, sort desc, dedupe by normalized title, pull-to-refresh button. (rss2json not used — your existing `rss-feed` edge function already parses XML server-side and is more reliable.)

### Error handling (uniform)
- Loading spinner already present per screen → kept
- On failure: console.error with API name + endpoint, return sample data, set `usingFallback=true`
- Small `<FallbackBanner />` component (text-only, uses existing `bg-muted` token, no new colors) shown when `usingFallback` is true

### Files

**Create**
- `supabase/functions/civic-api/index.ts`
- `supabase/functions/census-api/index.ts`
- `supabase/functions/legiscan-api/index.ts`
- `supabase/functions/openfec-api/index.ts`
- `supabase/functions/news-api/index.ts`
- `src/data/stateGeo.ts` (state capital + rough district center coords lookup)
- `src/components/FallbackBanner.tsx`
- `src/components/FindMyReps.tsx` (Home zip input + grouped results)

**Edit**
- `supabase/functions/congress-api/index.ts` (add `bill-summaries`)
- `src/data/apiConfig.ts` (add all new fetchers + cache helper + fallback util)
- `src/data/rssApi.ts` (merge NewsAPI source)
- `src/pages/Index.tsx` (mount `<FindMyReps />` below search bar)
- `src/pages/PoliticianDetail.tsx` (map, district card, finance card, bill summaries, LegiScan votes)
- `src/pages/News.tsx` (NewsAPI + dedupe + refresh)

### After approval, I will need from you
Through the secret prompt I'll send: `GOOGLE_CIVIC_KEY`, `CENSUS_KEY`, `LEGISCAN_KEY`, `OPENFEC_KEY`, `NEWSAPI_KEY`, `VITE_MAPBOX_PUBLIC_TOKEN`. Congress key is already configured.

Want me to proceed exactly as above, or change anything first (skip the Home zip input, skip Learn/Resources confirmation, insist on a literal `apiConfig.js` with raw keys despite the security risk, etc.)?
