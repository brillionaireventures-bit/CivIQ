
# CivIQ Live — Realtime News, Votes & Notifications

Method 2: Supabase Realtime WebSockets. No design-system changes. Six phases, fully sequenced.

---

## Phase 1 — Database (one migration)

Three new tables, all with RLS. Plus a `follows` table (referenced by the votes job but doesn't exist yet — confirm and I'll add).

**`news_articles`** — public-readable, service-role writes only.
- `source` (text), `title`, `summary`, `url` (unique), `image_url`, `category`, `published_at` (timestamptz), `tags` (text[]), `created_at`.
- Unique index on `url` for dedupe.
- Index on `published_at desc` for feed query.

**`votes_live`** — public-readable, service-role writes only.
- `congress` (int), `bill_number`, `bill_title`, `bill_summary`, `vote_date` (timestamptz), `result`, `yea_count` (int), `nay_count` (int), `category`, `bioguide_id`, `rep_name`, `rep_party`, `rep_state`, `rep_vote`, `created_at`.
- Unique composite index `(congress, bill_number, bioguide_id, vote_date)` for dedupe.
- Index on `vote_date desc`.

**`notifications`** — user-scoped.
- `user_id` (uuid, FK to `auth.users`), `type` (text: `vote`|`news`|`system`), `title`, `body`, `read` (bool default false), `metadata` (jsonb), `created_at`.
- RLS: users SELECT/UPDATE their own rows; service-role inserts.
- Index on `(user_id, created_at desc)` and `(user_id, read)`.

**`follows`** (NEW — referenced by votes job).
- `user_id` (uuid), `bioguide_id` (text), `created_at`. PK `(user_id, bioguide_id)`.
- RLS: users manage their own follow rows.

**Realtime enablement:**
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE
  public.news_articles, public.votes_live, public.notifications;
ALTER TABLE public.news_articles REPLICA IDENTITY FULL;
ALTER TABLE public.votes_live REPLICA IDENTITY FULL;
ALTER TABLE public.notifications REPLICA IDENTITY FULL;
```

---

## Phase 2 — Background jobs (2 edge functions + 2 cron schedules)

**`supabase/functions/fetch-news-background/index.ts`** (new)
- Fetches 5 RSS feeds in parallel via `Promise.all` + `Promise.allSettled` so one failure doesn't kill the batch:
  Reuters Politics, NPR Politics, PBS NewsHour, The Hill, Congress.gov most-viewed-bills.
- Parses with a small inline RSS/Atom parser (no NewsAPI).
- For each item: builds `{source, title, summary, url, image_url, category, published_at, tags}`.
- Dedupe: `INSERT ... ON CONFLICT (url) DO NOTHING` using service-role client. Returns counts per feed.
- CORS headers; logs per-feed success/failure.

**`supabase/functions/fetch-votes-live/index.ts`** (new)
- `GET https://api.congress.gov/v3/vote?limit=20&sort=date+desc&api_key=API_DATA_GOV_KEY`.
- For each vote with member-level detail (chases `url` once): produce one row per member position; dedupe via unique index.
- After successful inserts, query `follows` joined on `bioguide_id` for each new vote and bulk-insert notifications:
  - `type='vote'`, `title="${rep_name} voted ${rep_vote} on ${bill_number}"`, `body=bill_title`, `metadata={vote_id, bioguide_id, bill_number}`.

**Cron schedules** — created via `supabase--insert` (not migration, contains project URL + anon key):
```sql
select cron.schedule('fetch-news-every-10-min', '*/10 * * * *', $$...$$);
select cron.schedule('fetch-votes-every-15-min', '*/15 * * * *', $$...$$);
```
Requires `pg_cron` + `pg_net` extensions (will enable in migration).

**`supabase/config.toml`** — add `[functions.fetch-news-background]` and `[functions.fetch-votes-live]` blocks with `verify_jwt = false` (they're triggered by cron, not user JWT).

---

## Phase 3 — Realtime subscriptions (frontend)

**New shared hook: `src/hooks/useRealtimeFeed.ts`**
- Generic: `useRealtimeFeed<T>({ table, orderBy, filter?, limit=50, cacheKey })`.
- Returns `{ items, pendingCount, applyPending, status: 'connected'|'reconnecting'|'polling', refresh }`.
- Internals:
  - Initial fetch (50 rows, ordered desc).
  - Subscribe to `INSERT` events; new rows accumulate in `pending` (not auto-merged into `items`).
  - `applyPending()` prepends pending → items, trims to 50 (drop oldest).
  - Reconnection (Phase 5): exponential backoff 1s → 2s → 4s → 8s → 16s → 30s cap.
  - Polling fallback when status !== 'connected': `setInterval` 90s that diffs against newest `created_at`.
  - localStorage cache (Phase 6) read on mount before network; write after each successful fetch.

**New shared component: `src/components/live/NewContentBanner.tsx`**
- Pulsing gold pill at top: "{count} new {label} — tap to load".
- Auto-dismisses after 10s if not tapped (`setTimeout`, cleared on unmount/tap).
- Uses existing `#F0A500` gold — no new design tokens.

**New shared component: `src/components/live/LiveIndicator.tsx`**
- Props: `status: 'connected' | 'polling'`.
- Connected: pulsing `#E84040` dot + "LIVE" small-caps.
- Polling: gray dot + "UPDATING" small-caps.

**Wiring:**
- `src/demo/screens/NewsScreen.tsx` (also referenced from `pages/News.tsx`) — uses `useRealtimeFeed('news_articles')`; shows `<LiveIndicator>` in header, `<NewContentBanner label="stories">` at top.
- `src/demo/screens/HomeScreen.tsx` — in the "For You" tab, same news hook (shares cache via `cacheKey`).
- `src/demo/screens/TrackScreen.tsx` (Votes) — `useRealtimeFeed('votes_live')`; `<LiveIndicator>` in header, `<NewContentBanner label="vote">` ; tapping scrolls feed to top via existing `scrollActiveToTop`.

**Notifications bell:**
- New `src/hooks/useNotifications.ts` — subscribes to `INSERT on notifications` filtered by `user_id=eq.${currentUserId}`; maintains `unreadCount` + emits toast (sonner) per new row for 3s.
- New `src/components/live/NotificationsBell.tsx` — placed in `TopAvatar` row or `ProfilePanel` header; shows red dot + count when `unreadCount > 0`.
- Auth-gated: if no logged-in user, hook is a no-op (demo currently has no auth — see Open Questions).

---

## Phase 4 — Live indicator

Already covered by `LiveIndicator` above. Header layout in `NewsScreen` and `TrackScreen` gets a small flex row: existing title on left, `<LiveIndicator>` on right. No color/font changes beyond `#E84040` for the live dot.

---

## Phase 5 — Polling fallback + reconnection

Built into `useRealtimeFeed`:
- Channel `.subscribe((status) => ...)` handler maps `SUBSCRIBED → 'connected'`, `CHANNEL_ERROR / TIMED_OUT / CLOSED → 'reconnecting'`.
- On disconnect: start 90s polling interval, attempt reconnect with backoff `[1000, 2000, 4000, 8000, 16000, 30000]` (cap repeats 30s).
- On successful reconnect: clear poll interval, refetch latest as a single reconcile.

---

## Phase 6 — Performance

Inside `useRealtimeFeed`:
- localStorage key: `civiq:cache:${cacheKey}` → `{ ts, items }`. TTL 5 min — render instantly on mount if present, then revalidate.
- Hard cap `items.length ≤ 50`; FIFO trim on append.
- Pending buffer also capped (drop oldest if > 50 pending).

---

## File summary

**Created**
- `supabase/functions/fetch-news-background/index.ts`
- `supabase/functions/fetch-votes-live/index.ts`
- `src/hooks/useRealtimeFeed.ts`
- `src/hooks/useNotifications.ts`
- `src/components/live/NewContentBanner.tsx`
- `src/components/live/LiveIndicator.tsx`
- `src/components/live/NotificationsBell.tsx`

**Modified**
- `src/demo/screens/NewsScreen.tsx` — add hook, banner, indicator
- `src/demo/screens/HomeScreen.tsx` — wire For You tab to news hook
- `src/demo/screens/TrackScreen.tsx` — add hook, banner, indicator
- `src/demo/components/TopAvatar.tsx` (or `ProfilePanel.tsx`) — mount `NotificationsBell`
- `supabase/config.toml` — add function blocks
- `pages/News.tsx` if it renders its own list separately from `NewsScreen`

**Database** (one migration + one cron insert):
- Migration: `news_articles`, `votes_live`, `notifications`, `follows`, RLS policies, indexes, realtime publication, enable `pg_cron`/`pg_net`.
- Insert (`supabase--insert`): two `cron.schedule()` calls with the deployed function URLs + service-role auth header.

**No design changes.** Existing color tokens reused. Only new color literal: `#E84040` for the live dot.

---

## Open questions (please confirm before I execute)

1. **Auth?** The demo currently has no Supabase Auth wired up. Notifications are user-scoped — should I:
   a) Wire up a minimal email/password auth now so notifications actually deliver per-user, **or**
   b) Mock a single demo user for the bell (notifications visible to anyone for now, fix later)?
2. **`follows` table** — the spec says "checks the follows table" but it doesn't exist. I've added it above with shape `(user_id, bioguide_id)`. Confirm?
3. **News fetch from the browser** — the realtime subscription delivers new rows pushed by the edge function. Browsers won't fetch RSS directly (CORS) — that's correct, only the edge function does. Confirm understood.
4. **Voting endpoint shape** — `api.congress.gov /v3/vote` returns chamber-level summaries; per-member positions require a second fetch per vote. OK to do that fan-out (rate-limit aware), or only store one row per vote without rep breakdown? Spec implies per-rep, which is what I'll build unless you say otherwise.

Reply **go** to execute, or answer the questions and I'll execute with your choices.
