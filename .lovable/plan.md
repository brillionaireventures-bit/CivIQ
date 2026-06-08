## Why RepIQ looks empty today (audit)

After re-checking the Congress edge function response and the data layer, the page is rendering correctly — but the parsers and data sources behind it have drifted:

1. **Member parser picks the wrong term.** `congressService.getMember` reads `m.terms?.item?.[0] ?? m.terms?.[0]`. The live API returns `terms` as a plain array starting in 1987, so we use Pelosi's first term — `partyName` is undefined, `chamber` becomes `"House of Representatives"` (which `chamberLabel` doesn't match), district falls back to an old value, etc. Result: party badge, chamber, district line, and gauge label all look wrong or empty.
2. **Phone/website/twitter never get populated.** Real phone is at `member.addressInformation.phoneNumber`; the service hard-codes `phone: null, twitter: null`. So Contact buttons are disabled.
3. **Committees aren't fetched.** Congress.gov returns committees from a separate endpoint, not on member-detail. Service maps `m.committees` which doesn't exist → "Not available."
4. **Census + FEC calls fail silently** because they receive `state = "California"` (full name) instead of `"CA"`, and `chamber = "House of Representatives"` instead of `"House"`. The proxies expect 2-letter codes.
5. **Floor votes are demo-only.** `recentVotes` derives from `demoRepId`. The standalone `/repiq/:bioguideId` page never sets `demoRepId`, so the Votes tab always shows the "available in full profile" placeholder. The `votes_live` table (which already powers Discover) is never queried here.
6. **No bill expansion, no reactions, no comments, no link to VerdictCard** — these have never been wired on RepIQ.

## What we'll build

A single, rich RepIQ experience used by both entry points (`/repiq/:bioguideId` full page and the bottom-sheet modal in the demo app).

### 1. Fix the member parser (`src/services/congressService.ts`)
- Pick the **current** term: prefer `terms` entries where `endYear` is null/future, else the max `startYear`.
- Map `partyName` from `term.partyName` → fallback to last `partyHistory[]` entry.
- Normalize chamber: `"House of Representatives" → "House"`, `"Senate" → "Senate"`.
- Normalize state to 2-letter code via `term.stateCode`, fallback to a small full-name → code map.
- Pull `phone` from `addressInformation.phoneNumber`.
- Add a second call to `/congress-api?endpoint=member-committees&memberId=…` (extend the edge function if needed) and merge committees.
- Twitter handle: best-effort scrape from `m.officialWebsiteUrl` → leave null if unknown (button stays disabled, not broken).

### 2. New `getRepFloorVotes(bioguideId)` service (`src/services/votesService.ts`)
Reads from `votes_live` (already public). Returns last N votes for the rep with full bill metadata (`bill_number`, `bill_title`, `bill_summary`, `category`, `vote_date`, `rep_vote`, `yea_count`, `nay_count`, `result`, `congress`).

### 3. RepIQ Votes tab — expandable bill rows with reactions
New `RepVoteRow` component:
- Collapsed: vote chip (Yea/Nay/Present), bill number + short title, date.
- Expanded: full `bill_summary`, category badge, final tally, "View full bill" → `/bill/:billId` (existing VerdictCard route), and a **Reactions** strip (Agree / Disagree / 👍 Like) backed by a new `bill_reactions` table, plus a **Comments** count → opens an inline thread component backed by a new `bill_comments` table.

Tables (migration, with grants + RLS):
- `bill_reactions(user_id, bill_id, kind enum 'agree'|'disagree'|'like', created_at)` — unique `(user_id, bill_id, kind)`. Public SELECT counts via aggregate view; insert/delete requires auth.
- `bill_comments(id, bill_id, user_id, body, created_at)` — public SELECT, auth INSERT, owner DELETE.
- Both `ALTER PUBLICATION supabase_realtime ADD TABLE …` so counts update live.

Unauthenticated users see counts and a "Sign in to react" hint (no auth wall — fits the public-app posture).

### 4. RepIQPage upgrade (`src/pages/RepIQPage.tsx`)
- Render a real page layout (hero header with photo / name / party / chamber / state-district, follow button, share button) — not a centered modal overlay.
- Tabs: Overview (gauge, district, committees, finance), Votes (the new expandable list), Contact.
- Reuse the same building blocks as the modal so visuals match.
- SEO: set `<title>` and meta description per member.

### 5. RepIQModal alignment
- Swap demo-only `recentVotes` for `getRepFloorVotes(bioguideId)` when a `bioguideId` exists, falling back to the demo data when only `demoRepId` is set (preserves the marketing demo).
- Use the same `RepVoteRow` so expand + reactions work in the modal too.
- Re-enable Contact buttons now that phone/website populate.

### 6. Discover → Leader of the Day
No change to the linking flow (it already routes to `/repiq/:bioguideId`); it just starts showing real content once the page is rebuilt.

## Technical notes
- New edge-function endpoint: `congress-api?endpoint=member-committees&memberId=…` proxying `https://api.congress.gov/v3/member/{id}/committee-assignments` (24h cache via `api_cache`).
- New tables both add `service_role` full grants, `authenticated` insert/update/delete-own, `anon` SELECT (for public counts/comments display).
- Reactions stored individually so realtime channel can broadcast deltas; counts derived via a `bill_reaction_counts` view (`security_invoker=true`).
- Verdict navigation: existing `/bill/:id` route is reused; if a `bill_id` from `votes_live` doesn't match a slug we already know, fall back to opening Congress.gov in the in-app browser sheet.
- Memory rules: new tables follow the existing public-read / auth-write pattern documented in security memory.

## Out of scope
- Changing the Discover layout.
- New brand colors or fonts.
- Backfilling `votes_live` (uses whatever the existing cron has stored).
- Rate limiting (per project policy).
