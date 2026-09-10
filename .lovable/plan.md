# Merge the good parts of CivIQ v3

Bring the genuine improvements from the uploaded v3 source into this app, without losing the real photos, the full landing page, the phone-frame demo layout, or the database files.

## What gets brought in

1. **Mobile app packaging (Capacitor)** — adds the setup so the app can be built as a real iOS/Android app: the Capacitor config, the `@capacitor/*` packages, a small startup helper that handles status-bar/back-button behaviour on phones, and the `native:*` build scripts.
2. **App-wide error catcher** — if something breaks at runtime, the user sees a calm "something went wrong, reload" screen instead of a blank page.
3. **Faster first load** — pages load on demand rather than all at once, with a short "Opening CivIQ…" message while a page arrives.
4. **Phone-safe layout** — bottom tabs respect the iPhone home bar, tap targets get bigger, labels get slightly larger, and the browser bar picks up the CivIQ navy.
5. **Progress that sticks** — tracked reps and completed guides are remembered between visits; the demo can open on a chosen tab via a `?tab=` link.
6. **Friendlier lookup errors** — the ZIP/address rep lookup shows a clear retry message instead of hanging if the service is unreachable.
7. **About page** — new `/about` route from the upload, added to routing.
8. **Small extras** — `.env.example` listing the required key names (names only, no values), `RELEASE_CHECKLIST.md`, `VALIDATION.md`, the release smoke test, and the `geojson` types the globe file expects.

## What is deliberately not brought in

- The upload's placeholder grey images — your real logo, hero photo and six representative portraits stay.
- The upload's shortened home page and demo page — the full landing page and the desktop phone frame stay.
- `OriginalLanding.tsx` — a duplicate of an older landing page, not needed.
- The upload's edit to the backend connection file — that file is generated automatically here and must not be hand-edited; the app already has valid keys, so the "unconfigured" fallback isn't needed.
- The active-tab colour change (accent → secondary) — leaving your current colour unless you want it changed.

## Technical notes

- Deps to add: `@capacitor/core`, `@capacitor/cli`, `@capacitor/ios`, `@capacitor/android`, `@capacitor/app`, `@capacitor/browser`, `@types/geojson`.
- `capacitor.config.ts` uses appId `app.lovable.p9ea572baced547459f0d8849abe54c18`, appName `civiqdemo`, and the sandbox `server.url` for hot reload.
- New files: `capacitor.config.ts`, `src/lib/native.ts`, `src/components/AppErrorBoundary.tsx`, `src/pages/About.tsx`, `src/test/release.test.tsx`, `.env.example`, `RELEASE_CHECKLIST.md`, `VALIDATION.md`.
- Edited files: `package.json`, `index.html`, `src/main.tsx`, `src/App.tsx` (lazy + Suspense + `/about`), `src/demo/DemoApp.tsx`, `src/demo/TabBar.tsx`, `src/demo/DemoContext.tsx`, `src/components/FindMyReps.tsx`, `src/civiq-world/components/WorldView.tsx` (geojson type import).
- The `android/` and `ios/` folders in the upload are generated output — not copied; regenerated with `npx cap add` after export.
- No database changes, no edge function changes, no new colours or fonts.

## Verify

- Build and typecheck clean.
- `/`, `/demo`, `/about`, `/world` load; real logo and rep photos still render.
- Bottom tabs sit above the home bar; tracked reps survive a reload.
