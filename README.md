# CivIQ — Democracy in your pocket.

Track your reps. Follow the votes. Post with receipts. Stay informed.  
Everything a civic citizen needs — in one place.

---

## What is CivIQ?

CivIQ is a mobile-first civic engagement app built for the 52 million Gen Z voters who deserve better tools. It combines real-time congressional vote tracking, nonpartisan news, and a civic education layer into a single app — the first of its kind.

**Core features**

| Feature | What it does |
|---|---|
| **Home Feed** | Live civic dashboard — votes, news, and reps from your district |
| **CivIQ Feed** | Social feed where every post can cite a real congressional vote |
| **Discover** | Find your reps by address, ZIP, or location in seconds |
| **Votes** | Track every roll-call vote with plain-English bill summaries |
| **Civipedia** | Founding documents, government structure, presidents, policy center |
| **CivIQ World** | International leaders and country briefings |

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS |
| UI components | shadcn/ui + Radix UI |
| Mobile prototype | React Native + Expo |
| Backend / DB | Supabase (Postgres + Edge Functions + Realtime) |
| Maps | Mapbox GL JS (token served via edge function) |
| AI briefings | Anthropic Claude (via Supabase edge function) |
| Data | Congress.gov API, LegiScan, OpenFEC, Census ACS5 |

---

## Local development

### Prerequisites

- Node.js ≥ 18
- A Supabase project (free tier is fine for dev)

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Create your local env file (never commit this)
cp .env.example .env
# Fill in VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_SUPABASE_PROJECT_ID

# 3. Start the dev server
npm run dev
# App runs at http://localhost:8080 (or next available port)
```

### Environment variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase anon (public) key |
| `VITE_SUPABASE_PROJECT_ID` | Supabase project ID (used for edge function URLs) |

### Supabase edge function secrets (set via Supabase dashboard → Settings → Secrets)

| Secret | Used by |
|---|---|
| `API_DATA_GOV_KEY` | congress-api, fetch-votes-live |
| `MAPBOX_TOKEN` | mapbox-token, mapbox-static |
| `NEWSAPI_KEY` | news-api |
| `OPENFEC_KEY` | openfec-api |
| `LEGISCAN_KEY` | legiscan-api |
| `GEOCODIO_KEY` | geocodio-proxy |
| `ANTHROPIC_API_KEY` | country-briefing |
| `OPENSTATES_KEY` | openstates-api *(not yet provisioned)* |
| `NEWSDATA_KEY` | newsdata-api *(not yet provisioned)* |
| `CRON_SECRET` | fetch-votes-live (cron auth header) |

### Available scripts

```bash
npm run dev        # Start dev server
npm run build      # Production build (output → dist/)
npm run preview    # Preview production build locally
npm test           # Run Vitest unit tests
npm run lint       # ESLint
```

---

## Project structure

```
src/
  pages/           # Route-level components
  components/      # Shared UI components
  demo/            # Interactive prototype (live demo)
  feed/            # CivIQ Feed (social layer)
  civiq-world/     # International leaders / world map
  data/            # API config, static data, cache utilities
  services/        # News, census service wrappers
  lib/             # Cache layer (memory → localStorage → Supabase DB)
  integrations/    # Supabase client

supabase/
  functions/       # Deno edge functions (one directory per function)
  migrations/      # SQL migrations
```

---

## License & legal

© 2026 Brillionaire Ventures LLC. All rights reserved.  
CivIQ™ is a trademark of Brillionaire Ventures LLC.  
See [/terms](/terms) and [/privacy](/privacy) for full legal terms.
