# CivIQ

Track your reps. Stay informed. Take action.

CivIQ helps citizens know who represents them and how those representatives vote, with real-time vote tracking, nonpartisan news and civic education.

## Tech stack

- React 18, Vite, TypeScript, Tailwind CSS and shadcn/ui
- Supabase for auth, storage and edge functions (`supabase/functions/`)
- Capacitor for the iOS and Android apps

## Getting started

```sh
npm install
cp .env.example .env   # fill in the Supabase URL, publishable key and project id
npm run dev            # http://localhost:8080
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run test` | Run the Vitest suite |
| `npm run lint` | Lint with ESLint |
| `npm run typecheck` | Type-check the app |
| `npm run native:sync` | Build and sync to the native projects |

See [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md) and [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) for architecture and deployment notes.

## License

© 2026 Brillionaire Ventures. All rights reserved. See [LICENSE](LICENSE).
