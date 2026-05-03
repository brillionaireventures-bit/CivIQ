## Goal
Make politician cards on `/politicians` open a detail view at `/politicians/:bioguideId` showing the member's full profile plus their recent legislation fetched live from Congress.gov.

## Approach
- Reuse the existing secure `congress-api` edge function — it already whitelists `members` and `sponsored-legislation`. Add a new `member-detail` endpoint to fetch a single member by bioguideId (the list endpoint doesn't include bio/committees/contact data).
- Detail page is a new route, not a nested phone-frame screen, matching the `/politicians` list page added previously.

## Backend changes

### `supabase/functions/congress-api/index.ts`
- Add `"member-detail"` to `ALLOWED_ENDPOINTS`.
- Add case that requires `memberId` and proxies to `/member/{bioguideId}?format=json`. Returns the upstream `member` object which includes: `directOrderName`, `state`, `partyHistory`, `terms`, `addressInformation` (DC phone), `officialWebsiteUrl`, `depiction`, etc.

## Frontend changes

### `src/data/apiConfig.ts`
- Add `fetchMemberDetail(bioguideId)` calling `callCongress("member-detail", { memberId })` and returning the `member` object.
- Type `CongressMemberDetail` covering the fields we render: name, state, party history, terms (for chamber + termEnd), address (DC phone), official website, depiction image.
- Type `SponsoredLegislationItem` for the existing `fetchSponsoredLegislation` response: `{ introducedDate, congress, number, title, policyArea?: { name }, latestAction?: { actionDate, text } }`.

### `src/pages/PoliticianDetail.tsx` (new)
Route param: `bioguideId`. Two parallel fetches on mount: `fetchMemberDetail(id)` and `fetchSponsoredLegislation(id, 25)`.

Layout (responsive, max-w-4xl, follows existing site styling):
1. **Header card** — photo, full name, title (Senator/Representative derived from latest term), state, party badge in spec colors (D `#1D6FE8`, R `#E84040`, I `#F0A500`), chamber, **term end date** from `terms.item[latest].endYear`.
2. **Bio paragraph** — uses `member.profileText` if present, otherwise a generated fallback like *"{Name} is a {Party} {Title} representing {State}, currently serving in the {chamber}."*
3. **Bipartisan voting score** — Congress.gov doesn't expose this; render a labeled progress bar using a deterministic placeholder derived from bioguideId hash (40–80% range), with a small "Sample data" tag.
4. **Committee assignments** — `member.committees?.item` if present; otherwise show "Not available from public API" empty state.
5. **Top 3 funding sources** — static sample list explicitly labeled **"Sample data — for demonstration"** (Congress API doesn't provide funding; OpenSecrets would be a follow-up integration).
6. **Recent legislation** — list of cards from `sponsoredLegislation`. The `/sponsored-legislation` endpoint returns bills the member *introduced*, not roll-call votes. Each card shows:
   - Bill number + title
   - Policy area as the **category** badge
   - **Vote position**: shown as "Sponsored" (since these are bills they introduced; the API doesn't give per-bill yea/nay for the member here). A small footnote explains: *"Sponsored bills shown. Roll-call votes coming soon."*
   - **Pass/fail result**: derived from `latestAction.text` — "Became Law" / "Passed" / "Failed" / "In Progress" with color (green/red/amber).
   - Date: `introducedDate`
7. **Contact** — phone from `addressInformation.phoneNumber`, website link from `officialWebsiteUrl`. Both as buttons (tel: and external link).

Loading: spinner/skeleton. Error: friendly retry. Back button to `/politicians`.

### `src/pages/Politicians.tsx`
- Wrap each card in a `<Link to={`/politicians/${m.bioguideId}`}>` (or `useNavigate`) so taps open the detail page.

### `src/App.tsx`
- Add `<Route path="/politicians/:bioguideId" element={<PoliticianDetail />} />` above the catch-all.

## Honest limitations to surface in the UI
- **No real bipartisan score** — Congress.gov doesn't publish one. Shown as sample with a tag.
- **No funding sources** — needs OpenSecrets API; sample data clearly labeled.
- **No yea/nay roll-call votes per member** — the requested `sponsored-legislation` endpoint returns bills the member *introduced*, not their votes. We display these as sponsored bills with their latest action as pass/fail. True roll-call vote history needs `/house-vote` + `/senate-vote` endpoints joined per member, which is a much larger follow-up.

If you want, I can wire the OpenSecrets API for real funding data and the roll-call vote endpoints next.
