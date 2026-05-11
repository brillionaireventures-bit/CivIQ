## Goal
Replace the broken Geocodio-based `civic-api` with a **100% free, no-cost** stack that returns U.S. federal representatives (House + Senate) for a given address or ZIP.

## Recommended free stack

**Option A — ZIP-only, zero keys, zero setup (simplest)**
- **5 Calls API** (`https://api.5calls.org/v1/reps?location=ZIP`) — free, no key, returns House rep + 2 Senators with names, phone, photo, party.
- Limitation: ZIP only (not full street address), federal only.

**Option B — Full address, still free (recommended)**
Two free pieces combined in the edge function:
1. **U.S. Census Geocoder** (`https://geocoding.geocensus.gov/...`) — free, no key, no rate limit published. Returns lat/lng + Congressional District for any U.S. street address.
2. **@unitedstates/congress-legislators** — public GitHub YAML/JSON dataset of every current member of Congress with contact info, social, photos. Fetched once and cached. Free, no key.
- Pair district from #1 with legislator data from #2 → full House + Senate response.

**Option C — Federal + state legislators, free tier**
- **Open States API v3** — free with a key (generous free tier, no billing). Address → state + federal legislators. Requires `OPENSTATES_KEY` (free signup at openstates.org).

## Recommendation
Go with **Option B**. Truly free, no API keys to manage (so no more "invalid key" 403s), supports full street addresses, and the data quality matches Geocodio for federal lookups.

## Implementation outline (technical)
- Rewrite `supabase/functions/civic-api/index.ts`:
  1. Parse `?address=` query param.
  2. Call Census one-line geocoder → get lat/lng + 2020 Congressional District.
  3. Fetch `https://unitedstates.github.io/congress-legislators/legislators-current.json` (cache in-memory per cold start).
  4. Filter for: 2 senators of the state + 1 representative matching the district.
  5. Return normalized JSON matching the shape the frontend already expects.
- Remove `GEOCODIO_KEY` dependency.
- Smoke-test with `address=30314` (Atlanta, GA-5).

## Out of scope
- State legislators, mayors, city council (would need Option C or paid Cicero).
- Fixing the unrelated Reuters RSS feed.

Want me to proceed with Option B, or prefer A (ZIP-only) or C (adds state legislators)?