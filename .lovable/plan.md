# Reorganize Votes & Discover tabs

## Votes tab (`src/demo/screens/TrackScreen.tsx`)

Add a segmented toggle at the top: **[Roll-Call Votes] [My Reps]**.

- `section: "votes" | "reps"` state, default `"votes"`.
- **Roll-Call Votes** — existing TrackScreen content, unchanged.
- **My Reps** — port from current DiscoverScreen:
  - ZIP / name / state search input (reuse `fetchRepresentativesByZip` + `fetchAllMembers` from `@/data/apiConfig`).
  - Default demo rep list when input empty.
  - Result cards open existing `RepIQModal`.
  - "Tracked reps" row from `trackedRepIds` in `DemoContext` (chips → open RepIQ modal).
- Pill toggle styled like the one in `FindMyReps.tsx`.

## Discover tab (`src/demo/screens/DiscoverScreen.tsx`)

Replace rep finder with local-news search. Keep the search bar's position.

- Placeholder: `"Enter ZIP code for local news"`, restrict to 5 digits.
- On mount: read `localStorage["civiq:local-news-zip"]`; if present, prefill and auto-fetch.
- On submit: persist ZIP, then call `getLocalNewsByZip(zip)`.
- States:
  - Loading → 6 skeleton cards.
  - Success → list of cards (thumbnail w/ `/placeholder.svg` fallback, headline, source, time-ago via `timeAgo`, 2-line description with `line-clamp-2`).
  - Invalid ZIP or empty → `"No local news found for this area — try a nearby ZIP code"`.
- Article tap → opens in-app modal containing `<iframe src={article.url}>` with a close button. No `window.open`, no `target="_blank"`.

## News service (`src/services/newsService.ts`)

Add:

```ts
export type LocalNewsResult =
  | { status: "ok"; articles: NewsApiArticle[]; place: { city: string; state: string } }
  | { status: "invalid_zip" }
  | { status: "empty"; place: { city: string; state: string } };

export async function getLocalNewsByZip(zip: string): Promise<LocalNewsResult>;
```

Implementation:
1. `fetch('https://api.zippopotam.us/us/' + zip)`; on non-200 return `{ status: "invalid_zip" }`.
2. Extract `places[0]["place name"]` and `places[0]["state abbreviation"]`.
3. Call existing `call({ q: \`${city} ${state} local government politics community\` })` (already routes through the `news-api` edge function, keeping the API key server-side).
4. Return `ok` or `empty`.

## New components

- `src/demo/components/LocalNewsCard.tsx` — card + skeleton variant.
- `src/demo/components/LocalNewsArticleModal.tsx` — full-screen sheet on mobile / centered on desktop, in-app iframe viewer with close + a small "source" label.

## Out of scope

- TabBar labels/icons unchanged.
- Marketing `FindMyReps.tsx` component untouched.
- No backend/RLS changes.
