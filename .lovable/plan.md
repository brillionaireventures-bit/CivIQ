# RepIQ modal overhaul

Rebuild the RepIQ modal into a tabbed in-app panel (Overview / Votes / Contact) wired to real APIs, with consistent party/chamber labels and an in-app browser for external links. No new colors — reuse existing tokens plus the three party hexes already defined.

## 1. Shared helpers in `src/data/civiq.ts`

Add and export:
- `normalizeParty(raw: string): "D"|"R"|"I"` — checks for "democrat"/"republican" substrings, default `"I"`.
- `partyLabel = { D:"Democrat", R:"Republican", I:"Independent" }`
- `partyHex   = { D:"#1D6FE8", R:"#E84040", I:"#F0A500" }`
- `chamberLabel(t: string)` — returns `"Senator"` if input is `"Senator"`/`"Senate"`, else `"Representative"`.

Refactor every component that currently renders raw `party`/`chamber`/`memberType` strings (RepIQModal, MyRepsPanel, MembersPanel, RepVotingPattern, PoliticianDetail, Politicians page) to use these helpers. Party badge = pill with `backgroundColor: partyHex[party]` + white text — same pattern already in RepIQModal, just unified.

## 2. New services

**`src/services/congressService.ts`** (new)
- `getMember(bioguideId)` → `GET /v3/member/{bioguide}` via existing `congress-api` edge function.
- `getMemberVotes(bioguideId)` → `GET /v3/member/{bioguide}/votes`.
- `getBillTitle(congress, type, number)` → resolves missing bill titles.
- Returns typed `{ bipartisanScore, committees: [{name, role}], sponsoredBills: [...] }`.

**`src/services/fecService.ts`** (new) — wraps existing `openfec-api` edge function: `searchCandidate(name, state, office) → candidateId`, then `getTotals(candidateId)` → `{ receipts, disbursements, topCategory }`.

**`src/services/censusService.ts`** (new) — wraps existing `census-api` edge function: `getDistrictStats(stateFips, district)` → `{ population, medianIncome, unemploymentRate }`. Senators omit `district`.

All services return `null` on failure (never throw to UI) so we can fall back to demo data.

## 3. RepIQ modal rewrite (`src/components/RepIQModal.tsx`)

Structure:
```
Header (sticky)
  ← back  ·  photo · name · [party pill] [chamber pill] · State-District
  X close
[ Overview | Votes | Contact ]   ← segmented tabs
Scrollable body
```

Header uses `partyLabel[normalizeParty(...)]` and `chamberLabel(...)`. Back arrow + X both call `onClose` — no `navigate()` away.

### Tab 1 — Overview
New sub-components under `src/components/repiq/`:
- `BipartisanArcGauge.tsx` — animated SVG semicircle + needle, color = `partyHex.I` (#F0A500) when score<50, `partyHex.D` (#1D6FE8) when ≥50. Uses `useQuery` against `congressService.getMember` with `refetchInterval: 60000`.
- `DistrictMap.tsx` — reuses `mapbox-static` edge function. Zoom 7 for Senators, 10 for House; overlays district GeoJSON from `src/data/stateGeo.ts` where available.
- `DistrictStats.tsx` — population / median income / unemployment from censusService.
- `CommitteesList.tsx` — list with role badge (Chair / Ranking / Member).
- `CampaignFinanceCard.tsx` — Raised / Spent / Top category from fecService.

Each sub-section renders its own skeleton (`animate-pulse` divs) while loading and silently hides on error after falling back to demo data when available. Never render raw error text.

### Tab 2 — Votes
- `FloorVotesList` — `congressService.getMemberVotes`. Each item uses existing `VerdictCardV2`-style card + `ReactionBar` + track toggle. Yea = `text-success`, Nay = `text-destructive`, Abstain = `text-muted-foreground`.
- `SponsoredBillsList` — for each sponsored bill, if `title` missing call `getBillTitle`; show skeleton until resolved; if still empty after resolve, drop the item. Never render "Untitled bill".

### Tab 3 — Contact
- Call → `<a href="tel:...">` (native dialer, allowed).
- Email → `<a href="mailto:...">`.
- Website + X → open `InAppBrowserSheet` (new component, slide-up bottom sheet stacked on top of modal, contains an `<iframe>` + own close button). Never `window.open` / `target="_blank"`.
- `PromiseCheck` — reuse existing `src/components/votes/PromiseCheck.tsx` styling, listing rep commitments vs. voting record.
- "X people in this district are affected" line uses Census population from Overview's cached query.

## 4. In-app frame guarantee

- Audit and remove every `window.open`, `target="_blank"`, and external `href` in RepIQ-related components.
- `handleViewProfile` no longer navigates away — replaced by tabs inside the modal. Existing entry points (MyRepsPanel, MembersPanel, etc.) keep opening RepIQModal as a portal.
- `InAppBrowserSheet` provides ← Back / X Close; ESC closes the sheet first, then modal.

## 5. Data priority & error handling

Per section: Congress.gov → OpenFEC → Census → Mapbox → demo fallback in `src/data/civiq.ts`. Each fetch wrapped in `useQuery` with `retry: 1` and shown as skeleton while pending. Failures swallow into the fallback path.

## Files

**New**
- `src/services/congressService.ts`
- `src/services/fecService.ts`
- `src/services/censusService.ts`
- `src/components/repiq/BipartisanArcGauge.tsx`
- `src/components/repiq/DistrictMap.tsx`
- `src/components/repiq/DistrictStats.tsx`
- `src/components/repiq/CommitteesList.tsx`
- `src/components/repiq/CampaignFinanceCard.tsx`
- `src/components/repiq/FloorVotesList.tsx`
- `src/components/repiq/SponsoredBillsList.tsx`
- `src/components/repiq/ContactTab.tsx`
- `src/components/repiq/InAppBrowserSheet.tsx`

**Edited**
- `src/data/civiq.ts` — add `normalizeParty`, `partyLabel`, `partyHex`, `chamberLabel`.
- `src/components/RepIQModal.tsx` — tabbed shell, remove navigate-away.
- `src/demo/components/MyRepsPanel.tsx`, `src/demo/components/MembersPanel.tsx`, `src/components/votes/RepVotingPattern.tsx`, `src/pages/Politicians.tsx`, `src/pages/PoliticianDetail.tsx` — swap raw party/chamber renders for helpers.

No new colors, no new design tokens, no external link escapes.
