# Developer Guide

## Architecture
- React 18 + Vite + TypeScript + Tailwind
- Lovable Cloud (Supabase) for edge functions, auth, storage
- All third-party API calls routed through edge functions under `supabase/functions/*`

## Caching
Tiered cache via `src/lib/smartFetch.ts`:
1. In-memory (`src/lib/cache.ts`)
2. localStorage (`src/lib/persistentCache.ts`)
3. DB cache (`src/lib/supabaseCache.ts`)
4. Network

TTLs live in `src/lib/ttl.ts`. Raise them for stable data.

## Helpers
- `src/lib/retry.ts` — `retryWithBackoff()` with exponential backoff, skips 4xx.
- `src/lib/deduplicatedFetch.ts` — `deduplicate()` collapses concurrent requests by key.
- `src/lib/types.ts` — shared interfaces + `ApiError`.

## Edge functions
Located in `supabase/functions/`. Each has its own `index.ts` and shares CORS via `_shared/cors.ts`. Deploys happen automatically on Lovable Cloud.

## FAQ
- **News not loading?** Verify `NEWSDATA_KEY` in Cloud secrets.
- **Officials missing?** Check `OPENSTATES_KEY` and that the zip is a valid US zip.
- **Slow?** Raise TTLs in `src/lib/ttl.ts` for stable data.
- **429 errors?** Reduce request frequency or upgrade the upstream API tier.
