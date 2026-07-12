# Global Leaders Map — Plan

Extends `/world` so clicking any country reveals its major current officeholders. Nonpartisan AI-compiled cards for the world; real vote-tracked data for the US. No new colors, no new fonts, no new tables.

## What's already in place
- `TTL.WORLD_LEADERS = 4320` already exists in `src/lib/ttl.ts`.
- `src/civiq-world/lib/api.ts` already has `smartFetch`-wrapped country helpers (news, briefing). New leader helpers slot in beside them.
- `CountryPanel.tsx` and `WorldView.tsx` already implement the tabbed panel + globe interaction — we extend, not rebuild.
- `openstates-api`, `congress-api`, `geocodio-proxy`, and `LocalSearchView` already power US drill-down. Reuse.
- `api_cache` + `supabaseCache.ts` already handle DB-tier caching.

## Step 1 — Edge function `supabase/functions/world-leaders/index.ts`
- Mirror `country-briefing`: `verify_jwt = false`, full CORS on success and error, Zod-validated body `{ country: string, level: "national" | "regional" }`.
- Calls Lovable AI Gateway with `LOVABLE_API_KEY`, model `google/gemini-2.5-flash`, `response_format: json_object`.
- System prompt is strict and nonpartisan: neutral civic data assistant, verifiable facts only, no opinions, set `verified: false` when uncertain.
- `national` → head of state, head of government, up to 8 cabinet ministers, plus a legislature summary (chamber names, seat counts, next election year) folded into the response.
- `regional` → up to 30 top subnational executives (governors/premiers/first ministers) for admin-1 regions.
- Output shape returned to client:
  ```ts
  interface WorldLeader {
    name: string; title: string; jurisdiction: string;
    level: "national" | "regional"; party: string;
    keyIssues: string[]; // exactly 3
    termEnd: string;     // year or "unknown"
    verified: boolean;
  }
  interface WorldLeadersResponse {
    leaders: WorldLeader[];
    legislature?: { chambers: { name: string; seats: number }[]; nextElection: string };
  }
  ```
- On malformed JSON: retry once with "Return ONLY the JSON object, no prose." Then fail soft with `{ leaders: [] }` (200 OK, never 500 to client).
- Register in `supabase/config.toml` with `verify_jwt = false`.

## Step 2 — Client API (`src/civiq-world/lib/api.ts`)
Add two helpers, both wrapped in `smartFetch` with `TTL.WORLD_LEADERS`:
- `fetchWorldLeaders(country)` → key `world-leaders:national:${country}`
- `fetchRegionalLeaders(country)` → key `world-leaders:regional:${country}` (called only on user expand)
- Also add `prefetchWorldLeaders(country)` used by globe hover, matching the existing `prefetchCountry` pattern.

## Step 3 — `src/components/world/CountryLeadersPanel.tsx` (new)
Renders inside the existing `CountryPanel` as the new **Leaders** tab body:
- Horizontal-scroll row of national leader cards (photo-placeholder circle w/ initials, name in Playfair Display 700, title + jurisdiction in DM Sans, party chip, 3 key-issue bullets, term-end line). Reuses the existing 3D Rolodex card look — no new card design.
- Legislature summary block below the national row when present.
- "Regional Leaders" collapsible section — lazy-fetched on first expand so we don't burn AI calls unnecessarily. Skeletons while loading.
- Any card with `verified === false` shows a `#8899BB` footnote: "AI-compiled — verify before citing."
- **US branch:** if `country.code === "US"`, render the existing local pipeline instead: a zip input (reusing `LocalSearchView` logic inline) and real official cards from `openstates-api` / `congress-api` / `geocodio-proxy`, with tap-through to existing VerdictCards. No AI call for US.

## Step 4 — Globe + panel wiring (`WorldView.tsx`, `CountryPanel.tsx`)
- Add a third tab **Leaders** alongside News | Briefing.
- On country hover, call `prefetchWorldLeaders(country)` next to the existing news prefetch (skip for US).
- On country click, keep the fly-to animation; open panel with Leaders tab enabled and selected when appropriate.
- Add a bottom-left legend chip: `● Leaders available` in `#1D6FE8`, using existing chip styles.

## Step 5 — Database
No schema changes. All caching flows through the existing `api_cache` table via `supabaseCache.ts` inside `smartFetch`.

## Step 6 — Verify
1. Click France → Leaders tab shows president, PM, ministers, legislature summary. Second click logs `[cache] hit (memory|local|db) key=world-leaders:national:France`.
2. Expand Regional Leaders on Canada → premiers appear, exactly one AI call, cached after.
3. Click United States → real congressional data loads; zip `30314` returns Atlanta reps via existing edge functions.
4. `grep -r "VITE_" src` shows no new secrets in the client bundle.
5. All new UI uses existing tokens: `#0A0E1A` bg, `#111827` surfaces, `#1D6FE8` accent, Playfair Display headers, DM Sans body — no new colors or fonts introduced.

## Out of scope
- Real photo lookups for non-US leaders (initials placeholder only).
- Editing/curating AI output — `verified` flag is the sole trust signal.
- Any changes to existing Discover / RepIQ code paths.

## Technical notes
- New secret: none. Reuses `LOVABLE_API_KEY` already configured for `country-briefing`.
- One AI call per country per 3 days (national) plus one on-demand call for regional; both cached across memory → local → DB tiers.
- US path adds zero AI calls and zero new endpoints.
