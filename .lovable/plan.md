# Why Discover is struggling

Two real problems, both confirmed:

### 1. Leader of the Day has no real data
`daily-discovery` builds the leader from `votes_live`, but every row in `votes_live` has `bioguide_id = NULL` (22,980 rows, all null) — the ingester only stores **roll-call summaries**, not per-member votes. So the leader always falls back to the "Spotlight unavailable" placeholder with an empty photo. Today's cached payload literally contains `"Spotlight unavailable"`.

Topic of the Day is partially working (it grabbed a real bill title), but its summary/source are fine — the perceived "struggle" is that the leader card next to it looks broken.

### 2. The card doesn't fit
`LeaderOfTheDay` uses a fixed `200px` photo column and unbounded `recentActions` strings (up to ~95 chars) inside a flex column with no `min-w-0`. In the 902×1212 demo frame that's still cramped, and on the real mobile preview (375px) it overflows. Topic title can also be long enough (e.g. "Social Security Child Protection Act of 2025") to push past the card.

---

# Plan

## A. Real Leader of the Day (edge function)

Edit `supabase/functions/daily-discovery/index.ts`:

1. After picking the trending bill from `votes_live` (already works), call Congress.gov for that bill's sponsor:
   - `GET https://api.congress.gov/v3/bill/{congress}/{type}/{number}?api_key=...`
   - Read `bill.sponsors[0]` → `bioguideId`, `fullName`, `party`, `state`, `district`.
2. Build `leaderOfDay` from that sponsor:
   - `photo`: `https://bioguide.congress.gov/bioguide/photo/{first letter}/{bioguideId}.jpg`
   - `title`: `"U.S. Senator"` if `bill.originChamber === "Senate"` else `"U.S. Representative"`
   - `recentActions`: 3 short bullets — `"Sponsored {bill_number}"`, `"Voted {result} on roll call"`, plus a second recent bill from same sponsor via `/member/{bioguideId}/sponsored-legislation?limit=2` (best-effort, swallow failures).
3. If sponsor lookup fails, fall back to a curated list of well-known current members (Schumer, Johnson, Jeffries, Thune) so the spotlight is never empty.
4. Bust stale cache: change the cache key to `daily-discovery:v2:{date}` so today's bad payload is ignored.

## B. Layout fixes (frontend)

Edit `src/demo/components/discover/LeaderOfTheDay.tsx`:
- Shrink photo column to `140px` on `sm:` and add `sm:grid-cols-[140px_minmax(0,1fr)]` so the text column can shrink.
- Add `min-w-0` to the text flex column.
- `line-clamp-2` on each `recentActions` `<li>`; wrap name in `break-words`.
- Buttons wrap already; reduce padding so they sit on one row at narrow widths.

Edit `src/demo/components/discover/TopicOfTheDay.tsx`:
- Add `break-words` and reduce `text-2xl` → `text-xl` so long bill titles don't overflow.
- `line-clamp-2` on post snippets is already present; keep.

No other components or business logic change.

## Out of scope
- Backfilling per-member rows into `votes_live` (separate ingest job).
- Redesigning Discover or changing the brand palette.
- Auth-gated quiz status.

## Technical notes
- New env used: existing `API_DATA_GOV_KEY` (already a project secret) for the Congress.gov call.
- Cache TTL stays at 60 minutes.
- Sponsor lookup is one extra HTTP call per cache miss (once an hour), so no rate-limit risk.
