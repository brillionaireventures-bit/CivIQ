# Plan: Social + Retention Layer (8 features)

This is a large plan. I'd recommend shipping it in **3 phases**, but I'll lay out the full target and let you decide.

A few decisions needed up front — listed at the bottom. Nothing in here gets built until you approve.

---

## Phase 0 — Auth & schema foundation (required for everything else)

None of these features work without real users. Today CivIQ has no auth. Before any feature ships:

### Auth
- Add Lovable Cloud auth: **email/password + Google** (the standard defaults).
- New routes: `/auth` (sign in + sign up tabs), `/auth/reset` (forgot password), `/reset-password` (recovery callback).
- Add `useAuth()` hook + `<AuthProvider>` wrapping `App.tsx` using `onAuthStateChange` listener (set up *before* `getSession`).
- Auto-confirm email **OFF** (users verify before sign-in) unless you tell me otherwise.
- A "Sign in" pill replaces the avatar placeholder on the HomeScreen header when logged out.

### Database (single migration)

```text
profiles          (id uuid PK = auth.uid, username UNIQUE citext, display_name,
                   bio, avatar_url, state, district, zip, created_at, updated_at)
user_stats        (user_id PK→profiles, civic_score int, tier text generated,
                   streak_count, longest_streak, last_active_date,
                   elections_voted int, quizzes_completed int,
                   bills_tracked int, reps_contacted int)
score_events      (id, user_id, action text, points int, metadata jsonb, created_at)
                   -- append-only audit log; trigger updates user_stats
posts             (id, user_id, content text ≤280, attached_vote_id,
                   tags text[], stance text, like_count, comment_count,
                   created_at)
post_likes        (post_id, user_id, created_at)  PK(post_id,user_id)
post_comments     (id, post_id, user_id, content, created_at)
follows_user      (follower_id, following_id, created_at)
follows_rep       (user_id, rep_bioguide_id, created_at)
bill_tracks       (user_id, bill_id, created_at)
notifications     (id, user_id, type, title, body, payload jsonb,
                   read_at, created_at)
streak_actions    (user_id, action_date, action_kind)  -- one row per action/day
challenges        (week_number PK, title, description, steps jsonb,
                   reward_points, starts_on, ends_on)
challenge_progress(user_id, week_number, completed_steps jsonb,
                   completed_at)
user_roles        (user_id, role app_role)   -- per security rules
```

- All tables: RLS on. Public read where appropriate (`profiles`, `posts`, `post_likes`, `follows_user`); private read for `notifications`, `user_stats` (own row only), `bill_tracks`, `streak_actions`, `challenge_progress`, `score_events`.
- All writes restricted to `auth.uid() = user_id` **except** `user_stats`, `score_events`, `notifications` — those are written **only by edge functions / triggers** using the service role. The client has no insert/update on them.
- `profiles` auto-created via `handle_new_user()` trigger on `auth.users` insert. Username defaults to `user_<short id>` and is editable later.
- Roles live in `user_roles` with a `has_role()` security-definer function — no role columns on profiles (per the security rules).

### Username routing
- Add catch-all route `/@:username` rendering the public profile page. `react-router` route order: `/@:username` before `*`.
- Update `index.html` + a `<Helmet>` per-profile to support `civiqforus.com/@username` (requires `react-helmet-async`, install in this phase).

---

## Phase 1 — Profiles, Civic Index, Follow Reps, Streaks

### Feature 1 — User Profiles

**Files added**
- `src/pages/Profile.tsx` — public profile at `/@:username`. Header (avatar, display name, @handle, location, tier badge, score, follow/unfollow button, follower/following counts), stat grid (elections voted, quizzes completed, bills tracked, reps contacted), tabs: **Activity**, **Posts**, **Following**.
- `src/components/profile/ProfileHeader.tsx`, `StatGrid.tsx`, `ActivityList.tsx`.
- `src/hooks/useProfile.ts`, `src/hooks/useAuth.ts`.

**Files edited**
- `src/App.tsx` — add `/@:username`, `/auth`, `/reset-password` routes; wrap with `AuthProvider` + `HelmetProvider`.
- `src/demo/screens/HomeScreen.tsx` — top-right avatar opens **own** profile (`navigate('/@'+myUsername)`) for signed-in users; opens auth modal otherwise. Replaces the current `ProfileScreen` overlay path.
- `src/demo/DemoApp.tsx` — drop the demo-only `ProfileScreen` overlay (replaced by real profile route).

**Activity feed source:** `score_events` joined with friendly templates ("Completed quiz: How a bill becomes law · +50").

### Feature 2 — Civic Index Score

**Server-side scoring (manipulation-proof)**

New edge function: `supabase/functions/score-action/index.ts`
- POST body: `{ action: "quiz_complete" | "rep_lookup" | "bill_track" | "share_vote" | "contact_rep" | "register_vote" | "streak_7d" | "referral", metadata: jsonb }`
- Validates JWT, validates action against a server-side `POINTS` map, deduplicates (e.g. `rep_lookup` only awards once per `rep_id` per user — check `score_events` first), inserts into `score_events`.
- Trigger `score_events_after_insert` updates `user_stats.civic_score`, recomputes tier, increments per-action counters.

**Tier computation** lives in a Postgres function `civic_tier(score int)` returning the tier label; also mirrored client-side in `src/lib/civic.ts` for display.

**UI**
- `src/components/civic/TierBadge.tsx` — pill with tier color + star icon for Elite. Used wherever a username is shown.
- `src/components/civic/ScoreBar.tsx` — animated progress bar to next tier (framer-motion already not in deps; use CSS `transition-[width]` to avoid adding a dependency unless you want one).
- `src/components/civic/ScoreToast.tsx` — "+50 Civic Score" floating toast triggered by a `scoreEvents` Postgres realtime channel scoped to the user.

**Client wiring**
- `src/hooks/useCivicScore.ts` — subscribes to realtime `user_stats` row + emits toast on increment.
- Replace all current direct user-facing actions (quiz complete, rep lookup in `DiscoverScreen`, bill track on `TrackScreen`, share/contact buttons) with a single `awardScore(action, metadata)` helper that calls the edge function.

### Feature 4 — Follow Your Reps

**Files added**
- `src/components/reps/FollowRepButton.tsx` — toggles `follows_rep` row, optimistic UI.

**Files edited**
- `src/pages/PoliticianDetail.tsx` + `src/demo/screens/DiscoverScreen.tsx` rep detail view — add Follow button next to the rep header.
- `src/demo/screens/HomeScreen.tsx` — add **Following** tab to the 3 existing tabs: `For You · Votes · News · Following`. Following tab queries `votes` filtered to followed reps.

Push notification on rep vote is wired in Phase 3.

### Feature 6 — Daily Streaks

**Logic** (server side, via `track-streak-action` edge function called on every qualifying client action):
1. Insert into `streak_actions(user_id, today, action_kind)` if not already present for that kind today.
2. If `count(distinct action_kind) for today >= 2` and yesterday counted as a streak day → increment `user_stats.streak_count`.
3. If yesterday did not count → reset streak to 1 (and trigger `streak_break` notification).
4. At streak %7 == 0, insert a `streak_7d` score event (+75).

**UI**
- `src/components/streaks/StreakChip.tsx` — `🔥 7` chip in HomeScreen header next to the logo.
- `src/components/streaks/StreakProgressCard.tsx` — sits at top of For You feed each day, shows the 4 actions with checkmarks (2 needed).
- `src/components/streaks/StreakBreakScreen.tsx` — full-screen modal when a streak break notification arrives, Duolingo-style.

---

## Phase 2 — Social Feed, Trending, Weekly Challenge

### Feature 3 — Social Feed with Receipts

The existing standalone `/feed` route already has a mock posting UI. I'll replace its data layer with real Supabase and graft the **same** post system onto the Home feed (so there is one canonical social feed, not two).

**Files added**
- `src/components/social/PostComposer.tsx` — modal sheet, 280-char counter, vote-attachment picker (pulls from `votes` table), topic-tag chips, stance picker.
- `src/components/social/PostCard.tsx` — username + `TierBadge`, time, stance/topic chips, body, optional `AttachedVoteCard`, like/comment/share. Tapping attached vote → `/politicians/:bioguideId` (RepIQ profile).
- `src/components/social/AttachedVoteCard.tsx`, `LikeButton.tsx`, `CommentSheet.tsx`.

**Files edited**
- `src/demo/screens/HomeScreen.tsx` — floating "+" Post button anchored bottom-right above the tab bar; opens `PostComposer`. The For You feed mixes **posts**, news, votes, civic facts (4-card rotation now).
- `src/feed/screens/FeedScreen.tsx`, `ComposerScreen.tsx`, `PostCard.tsx` — swap mock data for Supabase queries against `posts`.

**Sort algorithm** (in `src/lib/feedRanking.ts`):
```text
score = civic_score_of_poster * exp(-hours_since_post / 24)
```
Implemented as a Postgres view `posts_ranked` so the client just `SELECT * FROM posts_ranked LIMIT 50`.

### Feature 7 — Trending in Your District

**Files added**
- `src/components/home/TrendingRow.tsx` — horizontal scroll row with 4 compact ranked cards.
- `supabase/functions/trending/index.ts` — given a zip, returns: most-tracked bill (count from `bill_tracks` filtered by users in that zip), most-discussed vote (post count by `attached_vote_id`), the local rep's most recent action (from existing `votes` data), days until next local election (static lookup table for demo).

**Files edited**
- `src/demo/screens/HomeScreen.tsx` — insert `<TrendingRow zip={userZip} />` between Block 2 (Find My Reps) and Block 3 (Feed Tabs).

### Feature 8 — Weekly Civic Challenge

**Files added**
- `src/components/home/WeeklyChallengeCard.tsx` — shows current week's challenge, 4-step progress, "X others doing this" count.
- `supabase/functions/challenge-step/index.ts` — validates a step completion, writes to `challenge_progress`, awards 200 points via the same `score-action` pipeline when all 4 steps done.

**Files edited**
- `src/demo/screens/HomeScreen.tsx` — `<WeeklyChallengeCard />` pinned to top of the **For You** tab content.
- Initial 4 rows seeded into `challenges` via a one-off insert: Know Your Committee · Track a Bill · Contact Your Rep · Voter Registration Drive.

---

## Phase 3 — Notifications

### Feature 5 — Notification System

**Files added**
- `src/components/notifications/NotificationDropdown.tsx` — opens from the bell icon. Lists notifications grouped by day, "Mark all read", tap to navigate.
- `src/components/notifications/NotificationBell.tsx` — bell icon + unread count badge; subscribes to realtime `notifications` for the current user.
- `supabase/functions/notify-vote/index.ts` — scheduled `pg_cron` job every 15 min: fetches new votes from Congress.gov API, finds users following those reps, inserts notifications.
- `supabase/functions/notify-bill-status/index.ts` — scheduled, checks tracked bills for status changes.
- `supabase/functions/notify-streak-reminder/index.ts` — scheduled daily at 7pm local: notifies users with active streak who haven't qualified today.
- `supabase/functions/notify-election-deadlines/index.ts` — scheduled daily: checks `elections` calendar (static or from a Vote.gov API), notifies users 7 days out.

**Files edited**
- `src/demo/screens/HomeScreen.tsx` — replace the current bell button with `<NotificationBell />`.

**Cron schedule** registered via `supabase--insert` (not migration) per the scheduled-jobs rules.

**Web push** is out of scope for v1 — notifications are in-app only (badge + dropdown). True push notifications require either native (Capacitor) or a third-party service (OneSignal). Flag this and ask if you want either.

---

## File change summary

### Added (~35 files)

```text
src/pages/
  Auth.tsx, ResetPassword.tsx, Profile.tsx
src/components/
  AuthProvider.tsx, AuthForm.tsx
  profile/ProfileHeader.tsx, StatGrid.tsx, ActivityList.tsx
  civic/TierBadge.tsx, ScoreBar.tsx, ScoreToast.tsx
  reps/FollowRepButton.tsx
  streaks/StreakChip.tsx, StreakProgressCard.tsx, StreakBreakScreen.tsx
  social/PostComposer.tsx, PostCard.tsx, AttachedVoteCard.tsx,
         LikeButton.tsx, CommentSheet.tsx
  home/TrendingRow.tsx, WeeklyChallengeCard.tsx
  notifications/NotificationBell.tsx, NotificationDropdown.tsx
src/hooks/
  useAuth.ts, useProfile.ts, useCivicScore.ts, useStreak.ts,
  useFollows.ts, useNotifications.ts, usePosts.ts
src/lib/
  civic.ts          (tier table + helpers)
  feedRanking.ts
  awardScore.ts     (client wrapper for score-action edge fn)
supabase/functions/
  score-action/index.ts
  track-streak-action/index.ts
  trending/index.ts
  challenge-step/index.ts
  notify-vote/index.ts
  notify-bill-status/index.ts
  notify-streak-reminder/index.ts
  notify-election-deadlines/index.ts
```

### Edited (~10 files)

```text
src/App.tsx                              add auth/profile/reset routes + providers
src/main.tsx                             HelmetProvider wrap
src/demo/screens/HomeScreen.tsx          streak chip, trending row, weekly challenge,
                                         Following tab, post composer button,
                                         real avatar → profile route, real bell
src/demo/DemoApp.tsx                     drop profile overlay
src/demo/DemoContext.tsx                 (no change unless we add "library" linkage)
src/demo/components/feed-cards/VoteCard.tsx   tap → /politicians/:bioguideId
src/demo/screens/DiscoverScreen.tsx      Follow button on rep detail
src/pages/PoliticianDetail.tsx           Follow button
src/feed/screens/FeedScreen.tsx          swap mock data → Supabase posts
src/feed/screens/ComposerScreen.tsx      same composer logic as new PostComposer
index.html                               (no change; per-route Helmet handles meta)
```

### Database

- 1 migration: all tables, RLS, `handle_new_user()` trigger, `civic_tier()` function, `score_events` trigger, `posts_ranked` view, `has_role()` + `user_roles`.
- 1 data insert (via `insert` tool): seed `challenges` rows and register cron jobs.

---

## Decisions needed before I start

1. **Auth methods.** Default is email/password + Google. Confirm, or drop Google?
2. **Push notifications.** In-app only (bell dropdown + badge) is v1. True device push needs Capacitor or OneSignal — add later, or not at all?
3. **Phasing.** Ship as 3 phases in 3 turns (recommended — each is a believable size) or attempt all 8 features + auth in one mega-turn? The latter will be long, risky, and harder to QA.
4. **Username rules.** Auto-generate `user_<id>` on signup with an "Edit username" prompt on first profile visit? Or force username choice at signup?
5. **Real congressional vote source for receipts.** Use the existing `votes` table in `@/data/civiq` (demo data) or wire the Congress.gov edge function to populate a real `votes` table in Supabase first? Real data is a non-trivial sub-project.

Default if you don't answer: (1) both, (2) in-app only with a TODO for push, (3) 3 phases, (4) auto-generate + edit later, (5) demo data for now.
