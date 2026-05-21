# Live Realtime News & Votes — Status Report

All 6 phases of this spec are **already implemented and live** in the project from earlier turns. Below is the audit so you can confirm before I touch anything.

## Phase 1 — Tables (DONE)

| Table | Columns | RLS |
|---|---|---|
| `news_articles` | id, source, title, summary, url, image_url, category, published_at, created_at, tags | public read |
| `votes_live` | id, congress, bill_number, bill_title, bill_summary, vote_date, result, yea_count, nay_count, category, bioguide_id, rep_name, rep_party, rep_state, rep_vote, created_at | public read |
| `notifications` | id, user_id, type, title, body, read, created_at, metadata | user reads/updates own |
| `follows` | user_id, bioguide_id, created_at | user reads/inserts/deletes own |

Realtime publication enabled on all three content tables.

## Phase 2 — Background Jobs (DONE)

- `supabase/functions/fetch-news-background/index.ts` — Reuters, NPR, PBS, The Hill, Congress.gov; `Promise.allSettled`; dedupe via `upsert(... onConflict:'url', ignoreDuplicates:true)`.
- `supabase/functions/fetch-votes-live/index.ts` — Congress.gov `/v3/vote` with `API_DATA_GOV_KEY`; dedupes; inserts notifications for each follower of the rep.
- `pg_cron` jobs scheduled: `fetch-news-every-10-min` (10 min), `fetch-votes-every-15-min` (15 min).

## Phase 3 — Realtime Subscriptions (DONE)

- `src/hooks/useRealtimeFeed.ts` — postgres_changes INSERT subscriptions for `news_articles` and `votes_live`.
- `src/hooks/useNotifications.ts` — per-user filtered INSERT subscription + 3s sonner toast + badge increment.
- `src/components/live/NewContentBanner.tsx` — pulsing gold banner, "X new stories — tap to load", auto-dismiss 10s.
- Wired into `NewsScreen`, `TrackScreen` (votes), `HomeScreen` For You tab.

## Phase 4 — Live Indicator (DONE)

- `src/components/live/LiveIndicator.tsx` — red `#E84040` pulse + "LIVE" when WS connected; gray + "UPDATING" when on polling fallback. Rendered in News and Votes headers.

## Phase 5 — Polling Fallback + Backoff (DONE)

Inside `useRealtimeFeed.ts`:
- `setInterval` poll every 90s when WS disconnected; stops on reconnect.
- Reconnect backoff `[1s, 2s, 4s, 8s, 16s, 30s]`.

## Phase 6 — Performance (DONE)

- localStorage cache per feed with 5-minute expiry; hydrates instantly on mount.
- Hard cap of 50 items; oldest trimmed from bottom as new prepend on top.

## Known limitation (not part of spec)

The notifications bell / per-user toast pipeline requires an authenticated user. There is currently **no sign-in UI** in the app, so `useNotifications` is a silent no-op for every visitor. The realtime feed banners and live indicator work for everyone — only the personal bell needs auth to light up.

## Proposed action

**Nothing to build for phases 1–6.** Options:

1. **Verify only** — I run a quick health check: confirm cron jobs are queued, hit both edge functions once, and tail their logs to confirm rows landing. No code changes.
2. **Add minimal email/password auth** so the notifications bell and follow-based alerts actually fire for real users.
3. **Both.**

Tell me which and I'll proceed (verify is read-only and safe to run immediately).
