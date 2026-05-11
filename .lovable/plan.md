## Summary
Add a **CivIQ Library** section: 7 new routes, 5 page components + 2 I'll author from spec (Government Structure, Government Directory), 4 data files, a Federal Register edge function, and a live "Recent Executive Orders" panel inside the Policy Center.

I'll wait for you to paste the data + page contents in step 3/4 — for now I'll scaffold the files with `// TODO: paste content here` placeholders so the routes don't 404 on first load.

## Files to be created

### Pages (7)
- `src/pages/library/LibraryHome.tsx` — placeholder, awaiting your content
- `src/pages/library/FoundingDocuments.tsx` — placeholder
- `src/pages/library/PresidentsPage.tsx` — placeholder
- `src/pages/library/PolicyCenter.tsx` — placeholder + live EO section (step 8)
- `src/pages/library/Timeline.tsx` — placeholder
- `src/pages/library/GovernmentStructure.tsx` — **fully built from your spec** (3 branches, checks & balances grid, "How a bill becomes a law" steps)
- `src/pages/library/GovernmentDirectory.tsx` — **fully built from your spec**, importing `CURRENT_CABINET` and `SUPREME_COURT_JUSTICES` from `presidents.ts` plus the Congressional leadership / independent agency static lists you provided

### Data (4)
- `src/data/library/foundingDocuments.ts` — placeholder export
- `src/data/library/presidents.ts` — placeholder, plus stub exports `CURRENT_CABINET = []` and `SUPREME_COURT_JUSTICES = []` so `GovernmentDirectory.tsx` compiles before you paste the real data
- `src/data/library/usHistory.ts` — placeholder
- `src/data/library/policies.ts` — placeholder

### Edge function
- `supabase/functions/federal-register-api/index.ts` — proxies `https://www.federalregister.gov/api/v1/documents.json` with whitelisted `op` values: `executive-orders`, `recent-rules`, `search`. No API key. CORS enabled.

## Files to be modified

- `src/App.tsx` — register the 7 `/library/*` routes above the catch-all `*`.
- `src/data/apiConfig.ts` — add `fetchRecentExecutiveOrders()` calling the new edge function.

## ⚠️ Two things in your spec I need to flag

### 1. The "bottom navigation bar" doesn't exist where you think
There is **no global bottom nav** on the site. There are two candidates:

- **Marketing/site header** (`src/pages/Index.tsx`) — top-of-page links: Problem · Features · Traction · The Ask. No Learn, no Resources. This is the only nav visible on `/library` routes.
- **Demo phone-frame TabBar** (`src/demo/TabBar.tsx`) — 5 tabs *inside the simulated phone preview*: Discover · Votes · News · Learn · You. There is **no "Resources" tab**, and these aren't router-based — they switch internal demo state, so a "Library" entry there cannot navigate to `/library` without rearchitecting the demo.

**My recommendation:** add a **"Library" link to the marketing site header nav** (next to "Problem/Features/etc.") so visitors on any `/library/*` page can find their way around. I'll skip the phone-frame TabBar entirely — adding a 6th tab there would break the layout and wouldn't navigate to `/library` anyway.

If you actually want the phone-frame TabBar changed, tell me and I'll instead add a Library button there that opens `/library` in a new tab.

### 2. `Index.tsx` carries a copyright header
That file is the marketing landing page (already has a `© 2026 Brillionaire Ventures` comment). Adding a nav link is a tiny edit, well within "no functional changes to existing screens."

## Step 8 detail — Live Executive Orders panel
At the top of `PolicyCenter.tsx`:

```text
LIVE EXECUTIVE ORDERS                  Source: federalregister.gov
┌─────────────────────────────────────────────────────────┐
│ EO 14123 · Improving Federal Cybersecurity              │
│ Signed Apr 28, 2026 · President Biden                   │
│ [View on federalregister.gov ↗]                          │
└─────────────────────────────────────────────────────────┘
```

- Loading spinner while fetching.
- Error/empty state: "Couldn't load live executive orders — see the static archive below." (Static policy DB renders unchanged underneath.)
- 5 most recent EOs, mapped from Federal Register's `executive_order_number`, `title`, `signing_date`, `president.name`, `html_url`.

## Out of scope
- I won't invent the contents of `LibraryHome.tsx`, `FoundingDocuments.tsx`, `PresidentsPage.tsx`, `Timeline.tsx`, `PolicyCenter.tsx`, or any of the 4 data files. Placeholders only until you paste your content.
- No changes to existing screens beyond the App.tsx route additions, the apiConfig.ts helper, and (if you approve recommendation #1) one nav link in `Index.tsx`.

## Open question
Confirm the nav placement: **(a)** add "Library" link to the marketing site header (recommended), **(b)** add it to the demo phone-frame TabBar instead, or **(c)** skip nav entirely — users reach `/library` only by typing the URL?
