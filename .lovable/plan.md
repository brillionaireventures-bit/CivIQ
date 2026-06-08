# Discover Page Rebuild — Plan

Replaces the current `DiscoverScreen` (local-news-by-ZIP) with a 5-section daily discovery layout. Local-news-by-ZIP moves to a secondary screen so we don't lose the feature (confirm below if you'd rather delete it).

## Open questions before build
1. **Replace or keep ZIP local-news search?** Spec doesn't mention it. Default: move it under the new Discover as a collapsed sub-section "Local news near you" beneath the Civic Feed.
2. **Quiz destination.** There is no `QuizHub` route today. Quiz UI lives in `src/feed/screens/QuizScreens.tsx`. Default: add a `/quiz?topic=<slug>` route that mounts those screens filtered by topic.
3. **Topic source of truth.** Default: edge function picks daily topic from (a) top trending Congress vote, else (b) most-liked civic feed post tag, else (c) top news cluster.
4. **Leader of the Day source.** Default: highest "activity score" in last 30 days = sponsored bill + vote count + civic feed mentions, restricted to Congress (uses existing `congress-api`).

---

## File-level changes

### New components (`src/demo/components/discover/`)
- `LiveNewsTicker.tsx` — horizontal auto-scrolling marquee. Pauses on hover. 8s interval advances index; CSS translate animation between items. Uses `smartFetch` cache key `discover:ticker` TTL 30 min.
- `TopicOfTheDay.tsx` — card with header (calendar + date), Playfair title, "Trending from {source}" subtitle, 2–3 sentence summary, embedded list of 3 most recent civic feed posts tagged with the topic (reuses `PostCard` in compact mode), CTA `Take the Quiz`. Renders `You scored X/10 — Retake?` when `userQuizStatus.hasQuizzedToday`.
- `LeaderOfTheDay.tsx` — hero card: 200×200 rounded photo left, name/title/state right, party badge top-right, 3 bullet "Notable recent action" rows, CTAs `View Record` (outline) + `Take Quiz` (filled). Navy→transparent gradient overlay on the photo column.
- `QuizOfferCTA.tsx` — banner with #1D6FE8 left border, dynamic copy `{leader.name} challenged you to learn about {topic.title}`, `Start Quiz` button. Hidden when `hasQuizzedToday`.

### Rewritten screen
- `src/demo/screens/DiscoverScreen.tsx` — replaces ZIP search with the 5-stack layout. Single `useQuery` to `daily-discovery`. Skeletons per section. Scroll container keeps existing `registerScrollContainer("discover", ref)` so the tab-bar "scroll-to-top" still works.

### Civic Feed reuse
- New helper `sortFeedByTopic(posts, topicTag)` in `src/feed/data.ts` — promotes topic-tagged posts to top, then existing `sortFeed` for the rest. Used by the bottom Civic Feed section embedded in Discover (reuses `PostCard`).

### Routing
- `src/App.tsx`: add `<Route path="/quiz" element={<QuizPage />} />` that mounts the existing quiz screens with `?topic=` filter. `View Record` navigates to `/repiq/:bioguideId` (existing).

### Edge functions (new)
- `supabase/functions/daily-discovery/index.ts` — orchestrator. Returns:
  ```ts
  {
    newsHeadlines: { id, source, sourceIcon, title, url, publishedAt }[],
    topicOfDay:   { slug, title, summary, source, trendingScore },
    leaderOfDay:  { bioguideId, name, title, state, party, photo, recentActions: string[] },
    userQuizStatus: { hasQuizzedToday: boolean, score: number | null }
  }
  ```
  Internally calls existing `news-api`/`newsdata-api`, `congress-api`, and queries `user_quiz_attempts` for `auth.uid()` (if JWT present; otherwise returns `hasQuizzedToday:false`). Cached server-side in `api_cache` with key `daily-discovery:YYYY-MM-DD`, TTL 60 min.
- `supabase/functions/news-ticker/index.ts` — lightweight wrapper over `news-api` returning top 15 headlines. Cached in `api_cache` key `news-ticker` TTL 30 min.

Both use `corsHeaders` from `npm:@supabase/supabase-js@2/cors`. No new secrets required (reuses `NEWSAPI_KEY`, `API_DATA_GOV_KEY`).

### Client cache
- Reuse `smartFetch` from `src/lib/smartFetch.ts`. Add TTL entries in `src/lib/ttl.ts`:
  - `DISCOVERY_DAILY: 60`
  - `NEWS_TICKER: 30`

---

## Layout / style

- Container: `bg-[#0A0E1A] text-foreground`, vertical stack, `gap-4`, `px-4 md:px-8`, `pb-24`.
- Ticker pinned to top inside scroll container, `bg-[#111827] border-l-2 border-[#1D6FE8] h-10`.
- Cards: `bg-[#111827] border border-[#1E2D45] rounded-2xl p-5`, hover `hover:opacity-95 hover:scale-[1.005] transition`.
- Typography: existing `font-display` (Playfair) for titles; `font-sans` (DM Sans) for body. No new tokens.
- Responsive: stack everything; on `md:` apply `max-w-2xl mx-auto`. Leader card spans full width on mobile, 2-col (`grid-cols-[200px_1fr]`) on `sm:`.

## Interactions
- Ticker headline click → `window.open(url, "_blank", "noopener")`.
- Topic CTA → `navigate('/quiz?topic=' + topic.slug)`.
- Leader "View Record" → `navigate('/repiq/' + leader.bioguideId)`; "Take Quiz" → same `/quiz` route with topic filter.
- Quiz banner button → `/quiz?topic=...`.
- Civic feed posts: unchanged `PostCard` interactions.

## Verification
- `/demo` Discover tab: 5 sections render, ticker auto-advances every 8s, click opens new tab.
- Network: only `*.supabase.co/functions/v1/daily-discovery` and `/news-ticker` calls; no direct third-party hosts.
- Console: `[cache] hit (memory|local|db) key=discover:daily` on second visit within an hour.
- Quiz state: after submitting `/quiz`, returning to Discover shows "You scored X/10" and hides the QuizOfferCTA.
- Mobile (375px): single column, 16px padding, no horizontal scroll except ticker.

## Not in scope
- Adding new colors/fonts.
- Backfilling historical topics.
- Changing the existing Feed tab.
