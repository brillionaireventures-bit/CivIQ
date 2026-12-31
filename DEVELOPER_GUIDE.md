# Developer Guide

## Architecture
- React 18 + Vite + TypeScript + Tailwind
- Supabase for edge functions, auth, storage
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
Located in `supabase/functions/`. Each has its own `index.ts` and shares CORS via `_shared/cors.ts`. Deploy with `supabase functions deploy`.

## FAQ
- **Linking to a story?** Wrap the card in `src/components/news/NewsLink.tsx`. It opens `/news/:id`, or the publisher directly when `licensed_sources.allow_reader` is off. Only show a publisher's image when `useSourceRules()` allows it.
- **Wrong or missing bill under a story?** The rule is in `supabase/functions/_shared/billMatch.ts`, with real examples in `src/test/bill-match.test.ts`. A doubtful match must stay hidden. Results are cached in `api_cache` under `article-context:v1:<article_key>` for 4 hours; raise the version when the rule changes.
- **News not loading?** News comes from the RSS feeds listed in `supabase/functions/_shared/rss.ts`; no API key is needed. The `fetch-news` cron job runs `fetch-news-background` every 5 minutes. Look at `last_error` and `last_success_at` in the `news_feed_status` table to see which feed is failing.
- **Officials missing?** Check `OPENSTATES_KEY` and that the zip is a valid US zip.
- **Slow?** Raise TTLs in `src/lib/ttl.ts` for stable data.
- **429 errors?** Reduce request frequency or upgrade the upstream API tier.
