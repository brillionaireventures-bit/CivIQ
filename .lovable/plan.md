## Plan: Add `mapbox-static` proxy + verify all edge functions

### 1. Request `MAPBOX_TOKEN` secret
Use `add_secret` to prompt you to store your Mapbox token as `MAPBOX_TOKEN` in Cloud. Nothing else proceeds until it's set.

### 2. Create `supabase/functions/mapbox-static/index.ts`
A thin proxy that:
- Handles CORS (`OPTIONS` preflight + headers on every response)
- Reads `MAPBOX_TOKEN` from `Deno.env`
- Accepts query params: `lon`, `lat`, `zoom` (default 12), `width` (default 600, max 1280), `height` (default 400, max 1280), `style` (default `streets-v12`), `marker` (optional `pin-s+ff0000`)
- Validates numeric ranges, rejects bad input with 400
- Calls `https://api.mapbox.com/styles/v1/mapbox/{style}/static/[{marker}({lon},{lat})/]{lon},{lat},{zoom}/{w}x{h}?access_token=...`
- Streams the PNG back with `Content-Type: image/png` and a `Cache-Control: public, max-age=86400` header

This keeps the token server-side; the frontend just calls `/functions/v1/mapbox-static?lon=...&lat=...`.

### 3. Deploy all edge functions
Deploy: `mapbox-static`, `congress-api`, `civic-api`, `census-api`, `legiscan-api`, `openfec-api`, `news-api` (and confirm `rss-feed` is current).

### 4. Smoke-test each function via `curl_edge_functions`
Run one sample call per function and post back the first 2 items (or first 2 fields if the response isn't a list) from each:

| # | Function | Query |
|---|---|---|
| 1 | congress-api | `endpoint=members` |
| 2 | civic-api | `address=30314` |
| 3 | census-api | `state=13` |
| 4 | legiscan-api | `op=getMasterList&state=US` |
| 5 | openfec-api | `endpoint=search&name=Nikema+Williams&state=GA` |
| 6 | news-api | `country=us&category=politics` |
| 7 | mapbox-static | `lon=-84.39&lat=33.75&zoom=11` (verify 200 + `image/png`) |

For any non-200, I'll pull `edge_function_logs` and report the cause (e.g., the known Google Civic v2 `representatives` deprecation — if that's still failing I'll note it and propose the v2 `voterinfo` fallback or moving to Cicero/Geocodio as a follow-up; not in scope to swap providers in this plan).

### 5. Deliverable summary
A short report in chat:
- Deploy status for all 7 functions
- For each test: HTTP status + first 2 result items
- Any failures with root cause and recommended next step

### Files touched
- **New:** `supabase/functions/mapbox-static/index.ts`
- **No frontend changes** in this plan — once verified, a follow-up can swap any hard-coded Mapbox token usage in the frontend to call this proxy. Say the word and I'll include that swap too.
