## Goal
Make sure the new "Recent votes" section on a politician's profile **always shows something** when data exists. Try Congress.gov first; if it returns no roll calls, fall back to LegisCan automatically.

## Architecture

```text
PoliticianDetail.tsx
        │
        ▼
fetchRecentVotesForMember(bioguideId, chamber)
        │
        ├── 1. Try congress-api  (Congress.gov roll calls)
        │       └── if ≥1 vote returned → DONE
        │
        └── 2. Fallback: legiscan-api  (LegisCan getRollCall)
                └── normalize to same shape, tag source: "legiscan"
```

The UI shows a small **"Source: Congress.gov"** or **"Source: LegisCan (fallback)"** label so users know which dataset they're seeing — important for transparency and to keep the fallback honest.

## Plan

### 1. Edge function — `supabase/functions/congress-api/index.ts`
Add the 4 roll-call endpoints from the previous plan:
- `house-votes`, `house-vote-members`
- `senate-votes`, `senate-vote-members`

Same `API_DATA_GOV_KEY`, same whitelist pattern.

### 2. Edge function — `supabase/functions/legiscan-api/index.ts`
Already supports `getMasterList`, `getRollCall`, `getBill`. Add one more op:
- **`getPerson`** — LegisCan's person endpoint, used to map `bioguideId` → LegisCan `people_id` (LegisCan keys members by their own ID, not bioguide).
- **`getSessionPeople`** — list all members of a given session so we can find the LegisCan `people_id` for a given name+state.

LegisCan's free tier rate limit is 30k queries/month, so we'll cache aggressively (24h in `localStorage`).

### 3. Helper — `src/data/apiConfig.ts`

```ts
type VoteRecord = {
  billNumber: string;
  billTitle: string;
  voteDate: string;
  question: string;
  result: "Passed" | "Failed" | "Other";
  memberPosition: "Yea" | "Nay" | "Present" | "Not Voting";
  source: "congress.gov" | "legiscan";
};

async function fetchRecentVotesForMember(
  bioguideId: string,
  chamber: "House" | "Senate",
  memberName: string,
  state: string,
  limit = 10,
): Promise<VoteRecord[]>
```

Logic:
1. Call `congress-api?endpoint={chamber}-votes&congress=119&limit=25`.
2. For each vote, fetch `{chamber}-vote-members` and find the `bioguideId` row.
3. If we end up with **≥ 3 votes**, return them tagged `congress.gov`.
4. **Otherwise** call LegisCan path:
   - `legiscan-api?op=getSessionPeople&state=US` (US Congress session) → find `people_id` matching name+state+chamber.
   - `legiscan-api?op=getMasterList&state=US` → recent bills.
   - For each bill with a roll call, `op=getRollCall&id={rollCallId}` → find the member's vote.
   - Return up to `limit` votes tagged `legiscan`.
5. Cache the merged result for 1 hour per `bioguideId`.

If both sources return nothing, return `[]` — UI shows "No recent floor votes recorded."

### 4. UI — `src/pages/PoliticianDetail.tsx`
Add a **Recent votes** section above "Recent sponsored legislation":

```text
RECENT VOTES                              Source: Congress.gov
┌─────────────────────────────────────────────────────────┐
│ H.R. 1234 · Defense Authorization Act                   │
│ Question: On Passage  •  Mar 12, 2026                   │
│ Result: Passed        McBath voted: [Yea]               │
└─────────────────────────────────────────────────────────┘
```

If `votes[0].source === "legiscan"`, show **"Source: LegisCan (fallback)"** in muted text + the existing `<FallbackBanner />` component, so the user understands why the data may look slightly different.

Loading state, empty state, and error state all explicit.

### 5. Smoke checks
- Lucy McBath (`M001208`, House, GA): expect Congress.gov result, ~10 votes.
- Pick an obscure bioguide that returns nothing from Congress.gov → confirm LegisCan kicks in.
- `curl_edge_functions legiscan-api?op=getSessionPeople&state=US` → confirm payload shape.
- Force-fail Congress.gov path locally (mock 500) → confirm fallback path renders.

## Files touched
- `supabase/functions/congress-api/index.ts` — add 4 endpoints
- `supabase/functions/legiscan-api/index.ts` — add `getPerson` + `getSessionPeople` ops
- `src/data/apiConfig.ts` — add `fetchRecentVotesForMember` with two-tier fallback + caching
- `src/pages/PoliticianDetail.tsx` — add Recent Votes section + source label

No new secrets (`API_DATA_GOV_KEY` and `LEGISCAN_KEY` are both already configured), no new dependencies, no DB changes.

## Out of scope
- State-legislature votes (LegisCan supports them, but UI is federal-only).
- Caching across users (would need a DB table — currently per-browser via `localStorage`).
- Showing every vote ever cast — capped at the most recent 10.

## Open question
LegisCan returns far fewer "Yea/Nay" labels than Congress.gov for non-controversial votes (lots are voice votes with no per-member record). Two options:

1. **Show only votes where the member's position is recorded** (cleaner, but list may be shorter).
2. **Show all recent floor activity**, marking voice votes as "No recorded position."

I'd recommend **option 1** for clarity — the section is called "Recent votes," not "Recent floor activity."
