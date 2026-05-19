# Plan — Make the Votes Tab Daily-Return-Worthy (8 Upgrades)

Scope: Votes tab on the Home screen + supporting components, data, and a small Supabase backend for reactions and streaks. All visual work stays inside the existing dark navy / gold palette and semantic tokens. No new colors, no new fonts.

---

## Architecture overview

```text
Home → Votes tab
 ├─ Top strip
 │   ├─ <VoteStreakBadge />            (UPGRADE 8)
 │   └─ <ZipPromptOrMyRepsBanner />    (UPGRADE 7)
 ├─ <DailyDigest />                    (UPGRADE 6, redesigned)
 ├─ <FilterBar default="myreps" />     (UPGRADE 7)
 └─ For each vote:
     <VerdictCard>                      (UPGRADE 1, redesigned)
       ├─ Recency pill (red/gold/gray) (UPGRADE 1)
       ├─ Tally bars + Verdict badge
       ├─ Your Rep strip (if zip set)
       ├─ Actions: See Who Voted / Share / Track
       ├─ <DistrictImpactCallout />    (UPGRADE 2)
       ├─ <VotingPatternHistory />     (UPGRADE 3, collapsible)
       ├─ <ReactionBar />              (UPGRADE 4, persistent)
       └─ <RelatedVotes />             (UPGRADE 5)
```

A lightweight `useZip()` hook in `DemoContext` exposes the user's saved ZIP, derived district (`GA-5` by default once a GA zip is entered), and "my reps" list.

---

## New files

### Data
- `src/data/votesRecency.ts` — pure helpers: `getRecencyTier(dateISO) → "breaking" | "recent" | "archived"`, label/color tokens (`text-destructive`, `text-accent`, `text-muted-foreground`), `relativeTime()`.
- `src/data/districtStats.ts` — typed `DistrictStats` shape (education, healthcare, housing, economy) + `getDistrictStats(district)` reading from a small JSON cache keyed by district (seeded for `GA-5`). Fallback to "Data unavailable" if missing. Source label constant: `"U.S. Census Bureau ACS 2023"`.
- `src/data/categoryImpactMap.ts` — maps `bill.category` → which `DistrictStats` fields to render (Education, Healthcare, Housing, Economy, Other).
- `src/data/relatedVotes.ts` — `getRelatedVotes(billId, limit=3)` pulling votes whose bill shares the same `category`, excluding self, sorted by recency.

### Components — Votes feature (`src/components/votes/`)
- `VerdictCardV2.tsx` — full redesign per UPGRADE 1. Replaces today's `VerdictCard` usage on the Votes tab (old file kept temporarily for the For You feed compact path; will be deleted in cleanup step). Sections: Recency pill, headline title, 2-sentence summary, tally bars (animated width), large PASSED/FAILED badge, optional Your Rep strip (only when `zip` set), action row.
- `YourRepStrip.tsx` — extracted Your Rep row (photo, name + party chip, big YEA/NAY pill).
- `VoteTally.tsx` — extracted YEA/NAY bars (exact count, percent under bar). Animates from 0 on mount.
- `WhoVotedPanel.tsx` — expansion under "See Who Voted": party-grouped breakdown using `tallies[billId].byParty` (added below).
- `VotingPatternHistory.tsx` — UPGRADE 3. Collapsed by default. Lists last 5 votes from `getVotesForRep(repId)` filtered by `bill.category`. Footer stats from `rep.bipartisanScore`. Only renders when current vote's rep is in the user's "my reps" set.
- `ReactionBarLive.tsx` — UPGRADE 4 reactions persisted to Supabase (`votes_reactions`). Optimistic update, count animation (CSS keyframe `pop` on change), gold highlight on selected reaction. Replaces `ReactionBar.tsx`.
- `RelatedVotes.tsx` — UPGRADE 5. Compact list of 2–3 related votes by category; each row is tappable and scrolls/swaps to that card (uses an in-page `selectedBillId` state to expand it).
- `DailyDigestV2.tsx` — UPGRADE 6 redesign. Dark navy `bg-card` with `border-accent/40` and gold header. Title switches `Today in Congress` / `Yesterday in Congress` based on `Date.now()` vs digest date. Lists up to 5 most significant votes. Footer: `Your reps voted with your interests on X of Y bills`. Dismiss button stores `civiq:digest:dismissed:<YYYY-MM-DD>` in `localStorage` (not sessionStorage). Reappears next morning automatically.
- `VoteStreakBadge.tsx` — UPGRADE 8. Reads streak from Supabase (`user_streaks`) for logged-in user, falls back to `localStorage` for anonymous. Shows `🗳️ N day vote streak`. Triggers milestone celebration overlay at 7 / 30 / 100 days.
- `MilestoneCelebration.tsx` — Lightweight confetti-free overlay (CSS scale + fade). Renders once per milestone (gated by `localStorage` flag).
- `FilterBar.tsx` — UPGRADE 7. Two pills: `My Reps` (default if ZIP set) / `All`. When `My Reps` active, shows banner "Showing votes from your N representatives" with `Change ZIP` and `See all votes` links.
- `ZipPromptInline.tsx` — UPGRADE 7. Shown above feed when no ZIP. Gold-bordered inline input. Submits to the same `useZip()` setter used by Find My Reps.

### Hooks
- `src/hooks/useZip.ts` — Reads/writes ZIP in `localStorage` (`civiq:user:zip`), derives `district` and `myRepIds` (looks up `representatives` filtered by `state` + `district`). Exposes `{ zip, district, myReps, setZip, clear }`.
- `src/hooks/useVoteStreak.ts` — On Votes tab mount, increments streak if last visit was yesterday, resets if older, no-op if same day. Persists to Supabase when authed, `localStorage` otherwise. Returns `{ streak, milestoneJustReached }`.
- `src/hooks/useReactions.ts` — Loads aggregate counts for a `billId` from Supabase, exposes `react(type)` with optimistic update + persistence.

### Supabase Edge Functions
- `supabase/functions/daily-digest/index.ts` — Scheduled function (pg_cron at 6am UTC, configurable). Pulls most recent 24h of `votes` for the demo seeded set (since this app uses curated demo data, the function will read from a `daily_digest` table seeded by the same function with deterministic picks). Writes one row to `daily_digest` keyed by date. The frontend reads the latest row via `supabase.from('daily_digest').select().order('date').limit(1)`.
- `supabase/functions/census-district-stats/index.ts` — Wraps the existing `census-api` function to return shaped `DistrictStats`. Caches per district for 30 days in `district_stats_cache` table.

### Data extensions
- `src/data/votesEnrichment.ts` (modify) — extend `tallies[billId]` with `byParty: { dem: {yea, nay}, rep: {yea, nay}, ind: {yea, nay} }` for UPGRADE 1's "See Who Voted" expansion. Add 2-sentence plain-English summaries for any bill missing one.

---

## Modified files

### `src/demo/screens/HomeScreen.tsx`
- Pull `useZip()` and `useVoteStreak()` at top of component.
- When `tab === "votes"`, render this block before the feed:
  1. `<VoteStreakBadge />`
  2. If no ZIP: `<ZipPromptInline />`. Else: `<MyRepsBanner />`.
  3. `<DailyDigestV2 />`
  4. `<FilterBar value={voteFilter} onChange={setVoteFilter} />`
- Replace the existing vote rendering branch with:
  ```tsx
  <VerdictCardV2 vote={item.vote} bill={item.bill} rep={item.rep} expanded={selectedBillId === item.bill.id} onToggle={...}>
    <DistrictImpactCallout billId={item.bill.id} category={item.bill.category} district={district} />
    <VotingPatternHistory repId={item.rep.id} category={item.bill.category} isMyRep={myRepIds.includes(item.rep.id)} />
    <ReactionBarLive billId={item.bill.id} />
    <RelatedVotes billId={item.bill.id} onPick={setSelectedBillId} />
  </VerdictCardV2>
  ```
- Filter `data.votes` by `myRepIds` when filter is `myreps`.
- Auto-scroll handling for "tap related vote" — `useEffect` on `selectedBillId` scrolling its card into view.

### `src/demo/DemoContext.tsx`
- Add `voteFilter: "myreps" | "all"` + setter (default derived from zip presence).
- Add `selectedBillId` + setter (used to expand a specific card).
- Surface `useZip` values through context so other screens can read the same ZIP.

### `src/data/civiq.ts`
- Add `getVotesByCategory(category, limit?)`.
- Add `getRepsByDistrict(state, district)`.

### `src/components/votes/VerdictCard.tsx`
- Mark deprecated; remove once all callers are on `VerdictCardV2`. (No callers remain after HomeScreen + TrackScreen migrate — see below.)

### `src/demo/screens/TrackScreen.tsx`
- Swap `VerdictCard` → `VerdictCardV2` with the same children stack to keep parity.
- Keep `PromiseCheck` and `RippleEffect` rendering (no UPGRADE-spec change for Track screen).

### `supabase/config.toml`
- Add config block for `daily-digest` and `census-district-stats` functions if non-default settings are needed (e.g. `verify_jwt = false` for the digest cron).

---

## Supabase schema (single migration)

```sql
-- Reactions on votes
create table public.votes_reactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  bill_id text not null,           -- maps to civiq Bill.id
  reaction text not null check (reaction in ('outraged','disappointed','expected','approved','celebrating')),
  created_at timestamptz not null default now(),
  unique (user_id, bill_id)         -- one reaction per user per bill (replace on change)
);
alter table public.votes_reactions enable row level security;
-- Public read of aggregate counts via a view (see below); writes require auth.
create policy "anyone can read reactions" on public.votes_reactions for select using (true);
create policy "auth users insert own reaction" on public.votes_reactions for insert
  to authenticated with check (auth.uid() = user_id);
create policy "auth users update own reaction" on public.votes_reactions for update
  to authenticated using (auth.uid() = user_id);
create policy "auth users delete own reaction" on public.votes_reactions for delete
  to authenticated using (auth.uid() = user_id);

-- Aggregated counts (cheap read for the bar)
create view public.votes_reactions_counts as
  select bill_id, reaction, count(*)::int as count
  from public.votes_reactions group by bill_id, reaction;

-- Vote streaks per user
create table public.user_streaks (
  user_id uuid primary key,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  last_visit_date date not null default current_date,
  milestones_reached int[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.user_streaks enable row level security;
create policy "users read own streak" on public.user_streaks for select
  to authenticated using (auth.uid() = user_id);
create policy "users upsert own streak" on public.user_streaks for insert
  to authenticated with check (auth.uid() = user_id);
create policy "users update own streak" on public.user_streaks for update
  to authenticated using (auth.uid() = user_id);

-- Daily digest cache (written by scheduled function)
create table public.daily_digest (
  date date primary key,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.daily_digest enable row level security;
create policy "anyone can read digest" on public.daily_digest for select using (true);
-- writes happen via service-role from the edge function (RLS bypassed)

-- Census stats cache (30-day TTL enforced at read time)
create table public.district_stats_cache (
  district text primary key,
  payload jsonb not null,
  fetched_at timestamptz not null default now()
);
alter table public.district_stats_cache enable row level security;
create policy "anyone can read district cache" on public.district_stats_cache for select using (true);
```

Auth: the existing app has no login flow. To stay functional for the demo, reactions and streaks will fall back to `localStorage` when `auth.uid()` is null. We do **not** flip the app to require auth in this plan. If you want the full Supabase-backed experience to be live for every user, we should add an email auth step as a separate request.

---

## Verification checklist

1. Votes tab loads with streak badge, ZIP prompt or My Reps banner, then Daily Digest, then filter bar.
2. Each vote card shows recency pill in the right color tier, plain-English summary, animated YEA/NAY bars with counts + percentages, PASSED/FAILED badge.
3. With ZIP set: Your Rep strip appears with photo, party, large YEA/NAY pill. Without ZIP: section hidden.
4. "See Who Voted" expands into party-grouped breakdown using `tallies[billId].byParty`.
5. Voting Pattern collapsed by default, expands to last 5 same-category votes + stats. Only visible for user's own reps.
6. Reaction tap optimistically increments, persists to `votes_reactions`, highlights selected in gold, animates count.
7. Related Votes shows 2–3 same-category items; tapping scrolls and expands that card.
8. Daily Digest shows on first visit each day, dismiss persists in `localStorage` keyed by date, returns next day.
9. My Reps filter is default when ZIP set; All filter shows full set. Banner text reflects rep count.
10. Streak increments on first Votes-tab visit per day; milestone overlays fire at 7/30/100.
11. No TS errors; no new colors/fonts; semantic tokens only.

---

## Not in scope

- Real Congress.gov roll-call ingestion (the app is demo-data driven; `tallies` stays curated). The plan adds the function and table so a real ingest can drop in later without UI changes.
- Email/password auth flow (Supabase persistence degrades gracefully to `localStorage`).
- Push notifications for digest.
- Civic Index points wiring across other tabs — UPGRADE 8 awards streak milestones locally; cross-tab point ledger is a separate feature.

---

## Open questions before I build

1. **Auth**: Reactions/streaks are most meaningful when persistent across devices. Want me to add an email magic-link auth step (gated to the Votes tab interactions) as part of this work, or keep the `localStorage` fallback only?
2. **District scope**: The demo currently assumes GA-5. Should the ZIP → district lookup go through the existing `census-api` / `civic-api` edge function for any US ZIP, or stay seeded for GA only?
3. **Old `VerdictCard.tsx` + `ReactionBar.tsx`**: OK to delete after migration, or keep as compact fallbacks for the For You feed?

