# Plan v2 — Votes Tab Upgrades with Three Locked Decisions

This revision locks the three open questions from the previous plan and re-scopes only what changes because of them. Everything else from the approved plan v1 still stands.

---

## Decision 1 — Magic-link auth gate (Supabase Auth)

### New files
- `src/hooks/useAuth.ts` — wraps Supabase Auth. Subscribes to `onAuthStateChange` first, then calls `getSession()` (per Lovable auth pattern). Exposes `{ user, session, loading, signInWithMagicLink(email), signOut() }`. Persists session via Supabase's default `localStorage` adapter (already configured in `client.ts`).
- `src/components/auth/SignInGate.tsx` — Compact bottom-sheet modal. Title: "Sign in to save your progress". Single email input + "Send magic link" button. After submit: success state "Check your inbox — we sent a link to {email}". No password. Magic link `emailRedirectTo: window.location.origin + "/demo"`.
- `src/components/auth/RequireAuth.tsx` — Render-prop / wrapper: `<RequireAuth onGuestAttempt={...}>{children}</RequireAuth>`. When guest clicks a gated control, intercepts and opens `SignInGate`. Used by `ReactionBarLive`, `TrackButton`, and the streak hook's first interaction.
- `src/pages/AuthCallback.tsx` (optional, only if Supabase redirects don't auto-resolve) — Tiny page that calls `supabase.auth.getSessionFromUrl()` then navigates to `/demo`. Otherwise the default `detectSessionInUrl` handles it.

### Supabase config
- Call `supabase--configure_auth` with `disable_signup: false`, `external_anonymous_users_enabled: false`, `auto_confirm_email: false`, `password_hibp_enabled: true`. (Magic link is part of email auth — no separate toggle.)
- Site URL / redirect URLs: the user must add their preview + published URLs in Cloud → Auth → URL Configuration. The plan will surface a one-line reminder after migration runs (this is the only manual step).

### Gating rules (which interactions require auth)
| Action | Guest behavior |
|---|---|
| Read votes, news, library | Allowed |
| Tap reaction | Open `SignInGate` |
| Tap "Track this bill" | Open `SignInGate` |
| Tap "Track this rep" / follow rep | Open `SignInGate` |
| Streak counts toward total | Streak only starts after first sign-in; before that, no streak badge is shown |
| Daily Digest dismiss | Allowed (localStorage) — purely UI state |

`SignInGate` shows once per session for the same email. The "Sign in to save your progress" copy appears as the subtitle.

### Storage migration
- When a guest signs in for the first time, `useReactions` and `useVoteStreak` migrate any local-only state into Supabase (insert reactions keyed by `user.id`, upsert streak). Guarded with a `civiq:migrated:<uid>` flag in `localStorage`.

### Modified files (auth)
- `src/integrations/supabase/client.ts` — **not edited** (auto-generated, already has localStorage session persistence).
- `src/App.tsx` — wrap routes in an `AuthProvider` that exposes `useAuth()` via context. Add `/auth/callback` route if needed.
- `src/demo/DemoContext.tsx` — keep, but `trackedRepIds` becomes derived from Supabase when signed in (`tracked_reps` table — see schema below).

### New Supabase tables (added to the migration from plan v1)
```sql
-- Tracked bills (was localStorage)
create table public.tracked_bills (
  user_id uuid not null,
  bill_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, bill_id)
);
alter table public.tracked_bills enable row level security;
create policy "own tracked bills read" on public.tracked_bills for select to authenticated using (auth.uid() = user_id);
create policy "own tracked bills write" on public.tracked_bills for insert to authenticated with check (auth.uid() = user_id);
create policy "own tracked bills delete" on public.tracked_bills for delete to authenticated using (auth.uid() = user_id);

-- Tracked reps (replaces in-memory trackedRepIds when signed in)
create table public.tracked_reps (
  user_id uuid not null,
  rep_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, rep_id)
);
alter table public.tracked_reps enable row level security;
create policy "own tracked reps read" on public.tracked_reps for select to authenticated using (auth.uid() = user_id);
create policy "own tracked reps write" on public.tracked_reps for insert to authenticated with check (auth.uid() = user_id);
create policy "own tracked reps delete" on public.tracked_reps for delete to authenticated using (auth.uid() = user_id);
```

Plus the `votes_reactions`, `user_streaks`, `daily_digest`, and `district_stats_cache` tables already specified in plan v1.

---

## Decision 2 — Any U.S. ZIP via existing `census-api`

### New / modified files

- `supabase/functions/census-api/index.ts` (modify) — add optional `zip` query param. When `zip` is provided:
  1. Map ZIP → state FIPS + congressional district. The cleanest source already in this project is `GEOCODIO_KEY` (Geocodio returns congressional district for any ZIP). Add a small helper that calls `https://api.geocod.io/v1.7/geocode?q={zip}&fields=cd&api_key=...` and picks the **highest-population** district when multiple are returned (Geocodio returns weighted population shares).
  2. If the ZIP spans multiple districts, include `multi_district: true` and `chosen_district: "GA-5"` in the JSON response so the UI can disclose it.
  3. Pass `state` + `district` to the existing ACS call.
  4. Return shaped `DistrictStats` (education, healthcare, housing, economy) instead of raw ACS arrays. This means the function now does its own ACS field expansion (B14005 series for school enrollment, B27001 for health insurance, B25064 for median rent, B25003 for tenure, B19013 for income, B23025 for unemployment). Add a typed response wrapper at the top of the file.

- `src/hooks/useDistrictStats.ts` — input: `zip`. Behavior:
  1. Read `civiq:district:<zip>` from `localStorage`. If present and `fetched_at` < 30 days old, return it.
  2. Otherwise call `supabase.functions.invoke('census-api', { body: { zip } })`.
  3. On success: cache to `localStorage` with `fetched_at`.
  4. On failure or `data === null`: return `{ stats: null, unavailable: true }` so the callout hides gracefully.

- `src/components/votes/DistrictImpactCallout.tsx` (rewrite) — props: `{ billId, category, zip }`. Uses `useDistrictStats(zip)`. If `unavailable`, returns `null`. Otherwise renders the category-specific stat:
  | Category | Field shown |
  |---|---|
  | Education | borrowers_count, schools_count |
  | Healthcare | uninsured_count, medicare_recipients |
  | Housing | median_rent, renter_pct |
  | Economy | median_income, unemployment_rate |
  | Other | hide section |

  Footer: `What this means for {district}` + `Source: U.S. Census Bureau ACS 2023`. If `multi_district`, append `Most-populated district shown.`

- `src/data/categoryImpactMap.ts` — unchanged from plan v1; maps `bill.category` → fields.

### Removed from plan v1
- `src/data/districtStats.ts` (the seeded GA-5 JSON) — no longer needed.
- `supabase/functions/census-district-stats/index.ts` — folded into the existing `census-api` function instead of adding a new one.
- `district_stats_cache` Supabase table — replaced by `localStorage` per-user cache (per Decision 2).

### Secrets
- Requires `CENSUS_KEY` (already set) and `GEOCODIO_KEY` (already set). No new secrets.

---

## Decision 3 — Keep `VoteCard.tsx` and `ReactionBar.tsx` as compact fallback

### Concrete impact
- `src/demo/components/feed-cards/VoteCard.tsx` — **unchanged**, used on Home → For You feed.
- `src/components/votes/ReactionBar.tsx` — **unchanged**, kept available for any compact surface that wants the local-only version.
- `src/components/votes/VerdictCardV2.tsx` (new, per plan v1) — used **only** on the Votes tab inside HomeScreen, plus TrackScreen recent votes.
- `src/components/votes/ReactionBarLive.tsx` (new) — used **only** inside VerdictCardV2.
- `HomeScreen.tsx`'s For You branch (`tab === "foryou"`) continues to render the existing `VoteCard`. The Votes branch (`tab === "votes"`) renders `VerdictCardV2` with the full enrichment stack.
- The current `src/components/votes/VerdictCard.tsx` (v1) is **not** deprecated/deleted in this revision since the user wants to keep alternatives. We will simply stop calling it. (No new callers, no rename.)

---

## Net file list after this revision

### New files
**Auth (Decision 1):**
- `src/hooks/useAuth.ts`
- `src/components/auth/SignInGate.tsx`
- `src/components/auth/RequireAuth.tsx`
- `src/contexts/AuthContext.tsx`

**Hooks & data (plan v1, kept):**
- `src/hooks/useZip.ts`
- `src/hooks/useVoteStreak.ts`
- `src/hooks/useReactions.ts`
- `src/hooks/useDistrictStats.ts` *(new, Decision 2)*
- `src/data/votesRecency.ts`
- `src/data/categoryImpactMap.ts`
- `src/data/relatedVotes.ts`

**Votes components (plan v1, kept):**
- `src/components/votes/VerdictCardV2.tsx`
- `src/components/votes/YourRepStrip.tsx`
- `src/components/votes/VoteTally.tsx`
- `src/components/votes/WhoVotedPanel.tsx`
- `src/components/votes/VotingPatternHistory.tsx`
- `src/components/votes/ReactionBarLive.tsx`
- `src/components/votes/RelatedVotes.tsx`
- `src/components/votes/DailyDigestV2.tsx`
- `src/components/votes/VoteStreakBadge.tsx`
- `src/components/votes/MilestoneCelebration.tsx`
- `src/components/votes/FilterBar.tsx`
- `src/components/votes/ZipPromptInline.tsx`

**Edge function (plan v1, kept):**
- `supabase/functions/daily-digest/index.ts`

### Modified files
- `src/App.tsx` — wrap with `AuthProvider`.
- `src/demo/DemoContext.tsx` — wire `trackedRepIds` and `selectedBillId` to Supabase when signed in.
- `src/demo/screens/HomeScreen.tsx` — Votes tab layout (streak, ZIP prompt, digest, filter, new cards). For You tab unchanged.
- `src/demo/screens/TrackScreen.tsx` — swap to `VerdictCardV2`.
- `src/data/civiq.ts` — add `getVotesByCategory`, `getRepsByDistrict`.
- `src/data/votesEnrichment.ts` — add `tallies[].byParty`, fill missing 2-sentence summaries.
- `src/components/votes/DistrictImpactCallout.tsx` — rewrite to use `useDistrictStats(zip)`.
- `supabase/functions/census-api/index.ts` — accept `zip`, do ZIP→district, return shaped `DistrictStats`.

### Files kept as-is (Decision 3)
- `src/demo/components/feed-cards/VoteCard.tsx`
- `src/components/votes/ReactionBar.tsx`
- `src/components/votes/VerdictCard.tsx` (kept, but no longer rendered)

---

## Supabase work (single migration + auth config + 1 deploy)

1. `supabase--migration` — creates `votes_reactions`, `votes_reactions_counts` view, `user_streaks`, `daily_digest`, `tracked_bills`, `tracked_reps`. All with RLS as detailed above. **Drops** `district_stats_cache` from plan v1 (not needed).
2. `supabase--configure_auth` — magic-link enabled (email auth), no auto-confirm, no anonymous users, HIBP on.
3. `supabase--deploy_edge_functions` — `census-api` (modified) and `daily-digest` (new).
4. `pg_cron` schedule for `daily-digest` at 6am ET (10:00 UTC) via `supabase--insert` (not migration, contains URL + anon key).

---

## Verification checklist (additions / changes only)

1. Guest taps a reaction → `SignInGate` opens with email field. Submitting shows "Check your inbox".
2. After clicking magic link in email → user returns signed in; reaction appears persisted in `votes_reactions` keyed by `auth.uid()`.
3. Guest tap on "Track" also opens `SignInGate`.
4. Entering a non-GA ZIP (e.g. `94110`, San Francisco) → `DistrictImpactCallout` shows CA-11 Census stats; ZIP/district pair cached in `localStorage` for 30 days.
5. Entering an unsupported/invalid ZIP → callout hidden, no error toast.
6. ZIP that spans multiple districts (e.g. `30303`) → callout shows `Most-populated district shown` note.
7. For You feed still shows old compact `VoteCard` exactly as today.
8. Votes tab uses the new `VerdictCardV2` for every vote.
9. Existing `VerdictCard.tsx` and `ReactionBar.tsx` files still present, just unreferenced from active screens.

---

## Open questions

None — Decisions 1, 2, 3 are locked. The only manual user action after I ship will be confirming the auth redirect URLs in Cloud → Auth → URL Configuration; everything else runs through tools.

Reply "go" and I'll start with the Supabase migration, then auth config, then the new files in batches.

