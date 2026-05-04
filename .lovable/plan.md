## Goal
Two backend swaps + full smoke test. No frontend changes.

---

## Change 1 — `supabase/functions/civic-api/index.ts` (rewrite)

Replace deprecated Google Civic v2 `representatives` with Geocodio, and **normalize** the response server-side into the exact shape `fetchRepresentativesByZip` already expects (`{ offices: CivicOffice[], officials: CivicOfficial[] }`). This keeps `src/data/apiConfig.ts` and `FindMyReps.tsx` untouched.

Logic:
- Read `GEOCODIO_KEY` from `Deno.env`; 500 if missing.
- Validate `address` query param (non-empty, ≤200 chars).
- `fetch("https://api.geocod.io/v1.7/geocode?q=" + encodeURIComponent(address) + "&fields=cd,stateleg&api_key=" + key)`.
- Pull `results[0].fields`:
  - `congressional_districts[].current_legislators[]` → federal. Build `office.levels = ["country"]`, `office.roles = ["legislatorUpperBody"|"legislatorLowerBody"]` based on `type` (`senator`/`representative`), `office.name = "U.S. Senator"` or `"U.S. House Representative — {state}-{district}"`.
  - `state_legislative_districts.house[].current_legislators[]` → state, `levels=["administrativeArea1"]`, `roles=["legislatorLowerBody"]`.
  - `state_legislative_districts.senate[].current_legislators[]` → state, `levels=["administrativeArea1"]`, `roles=["legislatorUpperBody"]`.
- For each legislator, map `bio.party` ("Democrat"/"Republican"/"Independent"), `bio.first_name + last_name` → `name`, `contact.url` → `urls`, `contact.phone` → `phones`, `contact.contact_form` appended to `urls`. Geocodio doesn't supply photos → `photoUrl` omitted (FindMyReps already falls back to initials).
- Build a parallel `officials[]` array; each `office.officialIndices` indexes into it. This matches the existing Google Civic shape exactly so the frontend parser in `apiConfig.ts` lines 252-277 keeps working.
- Local bucket stays empty (Geocodio doesn't supply mayors / city council). Existing `FallbackBanner` shows when totals=0; for a ZIP with reps the banner won't fire because federal+state will be populated.
- Standard CORS + JSON error responses.

No changes to `divisionId` semantics — emit a synthetic but stable string like `"ocd-division/country:us/state:ga/cd:5"` so the type stays satisfied.

---

## Change 2 — `supabase/functions/news-api/index.ts` (one-line target swap)

Replace `top-headlines` with `everything`. Keep CORS, error handling, and pass-through of the upstream JSON identical.

- Read query params: `q` (default `"congress OR senate OR legislation OR politics"`), `language` (default `"en"`), `sortBy` (default `"publishedAt"`), `pageSize` (default `"20"`).
- Drop the now-unused `country` and `category` params (still accepted but ignored, so existing frontend calls in `apiConfig.ts` line 460 — `country=us&category=politics&pageSize=20` — don't 400).
- Target: `https://newsapi.org/v2/everything?q={q}&language={language}&sortBy={sortBy}&pageSize={pageSize}&apiKey={NEWSAPI_KEY}`.
- Response shape (`{ articles: [...] }`) is identical between the two endpoints, so `fetchPoliticalNews()` and `NewsArticle` keep working with no edits.

---

## Change 3 — Smoke test all 7 functions

Deploy `civic-api` and `news-api`, then call each via `curl_edge_functions` and report HTTP status + first 2 items:

| # | Function | Query | Expected |
|---|---|---|---|
| 1 | congress-api | `endpoint=members` | First 2 `members[]` |
| 2 | civic-api | `address=30314` | First 2 `officials[]` (expect Ossoff/Warnock or Nikema Williams) |
| 3 | census-api | `state=13` | First 2 fields of GA row (NAME + B19013_001E) |
| 4 | legiscan-api | `op=getMasterList&state=US` | First 2 bills |
| 5 | openfec-api | `endpoint=search&name=Nikema+Williams&state=GA` | First 2 `results[]` |
| 6 | news-api | `q=congress` | First 2 `articles[]` |
| 7 | mapbox-static | `lon=-84.39&lat=33.75&zoom=11` | 200 + `image/png` + byte size |

Any non-200 → pull `edge_function_logs` for that function and report the cause inline.

---

## Files touched
- **Modified:** `supabase/functions/civic-api/index.ts` (full rewrite, ~70 lines)
- **Modified:** `supabase/functions/news-api/index.ts` (swap endpoint + params, ~10 line diff)
- **No frontend files modified.**
- **No DB migrations, no new secrets** (`GEOCODIO_KEY` already saved per your message).
