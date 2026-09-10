# Plan: Full code export for your developer

## Goal
Produce one downloadable file containing the entire app source so a developer can clone it and fix bugs. The existing bundle (`civiq-full-code.txt`, July 12) is stale — it predates the RepIQ rebuild, Discover page, 3D globe, and ZIP-to-globe flow.

## What the bundle includes
- `src/` — all TypeScript/TSX/CSS (components, pages, demo, feed, civiq-world, services, lib)
- `supabase/` — every edge function (`index.ts` files), `_shared/`, and `config.toml`
- Root config — `package.json`, `vite.config.ts`, `tailwind.config.ts`, `tsconfig*.json`, `index.html`, `postcss.config.js`, `components.json`, `eslint.config.js`, `vitest.config.ts`
- Docs — `README.md`, `DEPLOYMENT_CHECKLIST.md`, `DEVELOPER_GUIDE.md`
- `public/` text assets (robots.txt, humans.txt, placeholder.svg)

## Format
Single `civiq-full-code-v2.txt` at `/mnt/documents`, delivered as a chat attachment. Each file is delimited with a clear header:

```text
===== FILE: src/App.tsx =====
<file contents>
```

## Exclusions (deliberate)
- `node_modules/`, lockfiles, `.git` — restorable via `npm install`
- `.env` and any secret values — your developer should get their own keys; the file will note which env vars are required (from `.env.example`-style listing of names only)
- Binary assets (images in `src/assets`, `public/favicon.ico`) — listed by path in a manifest section at the top so the developer knows they exist; they can't be meaningfully embedded as text

## Header section
Top of the file includes: project overview, how to run (`npm install && npm run dev`), required env var names (no values), required backend secrets names (no values), edge function list, and the binary-asset manifest.

## Verify
- Confirm file count in bundle matches source tree count
- Spot-check a few sections render correctly
