## Goal
Type any U.S. ZIP code into the search bar → see that ZIP's 3 federal reps (2 senators + 1 House rep) → tap any of them to open their full profile.

## Good news
Everything we need is already wired up — no new APIs, no new keys, no new database:
- `civic-api` edge function already does **ZIP → state + congressional district → 3 legislators** (Census Geocoder + unitedstates/congress-legislators, both free).
- `PoliticianDetail.tsx` already renders a full profile from a `bioguideId`.
- The `congress-api` function already serves member detail by `bioguideId`.

We just need to teach the search bar to recognize a ZIP and route the result through to those existing pieces.

## Plan

### 1. Discover screen ZIP search — `src/demo/screens/DiscoverScreen.tsx`
- Detect 5-digit ZIP input (`/^\d{5}$/`) in the existing input.
- On ZIP match, call `supabase.functions.invoke("civic-api", { address: zip })` (debounced ~400 ms).
- Render the 3 returned officials in a **"Your representatives for ZIP 30314"** section above the regular results, each as a tappable card (photo, name, party chip, "Senator GA" / "House GA-5").
- Tapping a rep → navigate to `/politicians/<bioguideId>` (the existing detail page) — the demo's `setSelectedRepId/setTab` flow only knows the 8 hard-coded reps, so for real members we route to the full profile page instead.
- Loading + empty + error states ("Couldn't find reps for that ZIP — try a 5-digit U.S. ZIP").
- Non-ZIP text continues to filter the existing list (we'll swap this to all-Congress in step 3).
- "Use my location" button → `navigator.geolocation` → reverse-geocode via Census `coordinates` endpoint (already used inside `civic-api`); fall back to current GA hard-code if denied.

### 2. Politicians page ZIP search — `src/pages/Politicians.tsx`
- Add the same ZIP-aware search input above the Party/Chamber chips.
- ZIP entered → pin a "Your representatives" row at the top (3 cards) using the same `civic-api` call, then show the regular filtered list below.
- Plain-text search filters by name/state/party.

### 3. Make non-ZIP search useful — full Congress roster
The static demo list of ~8 reps is why name search feels broken. Fix in the same pass:
- New `congress-api` endpoint case `members-all` that paginates Congress.gov (`/member?currentMember=true&limit=250` × offsets 0/250/500), with a 1-hour in-memory cache and `legislators-current.json` fallback if Congress.gov fails.
- New `fetchAllMembers()` helper in `src/data/apiConfig.ts` shared by both Discover and Politicians.
- Discover and Politicians now search the real ~541-member roster.

### 4. Profile route compatibility
- `civic-api` returns officials shaped from `legislators-current.json`; we need the **bioguide ID** in that response so the click-through can hit `/politicians/<bioguideId>`. The function already has `l.id?.bioguide` — we'll add it to the `CivicOfficial` payload (small, additive change).
- `PoliticianDetail.tsx` already loads from bioguide, so no further work there.

### 5. Smoke checks
- `curl_edge_functions civic-api?address=30314` → 3 officials, each with a `bioguideId`.
- Manual ZIPs: `30314` (Atlanta), `10001` (NYC), `90001` (LA), `99501` (Anchorage), `00601` (PR — should gracefully say "no House rep" since territories have non-voting delegates).
- Tapping each card opens the full profile page.

## Files touched
- **Edited:** `supabase/functions/civic-api/index.ts` (add `bioguideId` to response), `supabase/functions/congress-api/index.ts` (add `members-all`), `src/data/apiConfig.ts` (`fetchAllMembers`, `lookupByZip`), `src/demo/screens/DiscoverScreen.tsx`, `src/pages/Politicians.tsx`.
- **No new secrets, no new dependencies, no DB changes.**

## Out of scope
- State legislators / governors / mayors (would need Open States API).
- Address-level search (street + city). ZIP-only as requested; address geocoding already exists in `civic-api` if you want it later — same code path.
- Saving a user's "home ZIP" to their profile (no auth yet).

## Open question
For ZIP results in Discover — tapping a rep should open the **full `/politicians/<bioguideId>` profile page** (real data), not the demo's track screen. OK to navigate out of the phone-frame demo for ZIP-found reps? (The demo's `TrackScreen` only knows the 8 hard-coded reps and would 404 on real bioguide IDs.)
