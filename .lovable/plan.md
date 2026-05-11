## Goal
Incorporate the uploaded `CivIQ_Terms_Page.jsx` into the app at `/terms`, add a matching `/privacy` page, ship a global copyright/trademark notice, surface a confidential demo banner via `?demo=true`, and layer in lightweight anti-copycat deterrents throughout the app.

## 1. Terms of Service — `/terms` (`src/pages/Terms.tsx`)
Port the uploaded JSX into the project, but **adapted to CivIQ's existing design system** (no inline styles, no Google Fonts import, no `<style>` injection — use Tailwind semantic tokens already defined in `src/index.css` / `tailwind.config.ts`).

Keep all 11 sections of legal copy verbatim:
1. Acceptance of Terms · 2. Ownership and Intellectual Property · 3. Permitted Use · 4. Data Sources and Attribution · 5. Political Neutrality and Disclaimer · 6. Privacy · 7. No Warranty · 8. Limitation of Liability · 9. Confidentiality During Demo Period · 10. Governing Law · 11. Contact Information.

Keep the interactive features:
- Sticky header with CivIQ logo + "Legal Agreement" shield.
- Title block with "TERMS OF SERVICE · v1.0 · Effective May 4, 2026 · Governed by Georgia Law".
- Scroll-progress bar that unlocks the Accept button at >92% scroll.
- Numbered, divider-separated sections in a scrollable card.
- Acceptance form (Name, Email, checkbox) → success/receipt view with timestamp + Print/Save as PDF.
- Footer line: © 2026 Brillionaire Ventures · CivIQ trademark · Cameron Cannon, Founder · Atlanta, GA.

Refactor notes:
- Replace inline `styles` object with Tailwind classes using semantic tokens (`bg-background`, `bg-card`, `border-border`, `text-foreground`, `text-muted-foreground`, `text-primary`).
- Replace ad-hoc Playfair/DM Sans import with the project's existing display/body fonts.
- Keep the `@media print` rule via a small scoped `<style>` block (acceptable for print-only CSS).
- Replace native `<input>` with shadcn `Input`, `Checkbox`, `Button`.
- SEO: `<title>Terms of Service · CivIQ</title>`, meta description, canonical, single H1.
- "Acceptance" is recorded only client-side (matches the upload). Add a one-line note in the receipt that records are also kept server-side by Brillionaire Ventures (no backend wiring — just disclosure consistent with the original).

## 2. Privacy Policy — `/privacy` (`src/pages/Privacy.tsx`)
Same visual shell as Terms (header, title block, sectioned card, footer), no acceptance form. Sections:
- **What We Collect** — ZIP / address (only at lookup time, not retained), anonymous usage analytics (page views, feature taps), device/browser metadata for debugging.
- **What We Do Not Collect** — No sale of personal information, no political affiliation stored, no contact lists, no precise GPS, no profile of voting intent.
- **Cookies & Analytics** — First-party session cookies; aggregated product analytics; no third-party ad tracking.
- **Third-Party APIs** — Notes that addresses sent to Geocodio / Census for representative lookup are subject to those providers' policies.
- **Children** — Not directed at users under 13.
- **Data Retention & Your Rights** — How to request deletion.
- **Contact** — `brillionaireventures@gmail.com`.
- **Effective date** — May 4, 2026 · Version 1.0.

## 3. Global Copyright Footer — `src/components/CopyrightFooter.tsx`
Reusable block:
> © 2026 Brillionaire Ventures. All rights reserved.
> CivIQ™ is a trademark of Brillionaire Ventures · Cameron Cannon, Founder · Atlanta, GA.
> [Terms](/terms) · [Privacy](/privacy) · brillionaireventures@gmail.com

Mount strategy:
- Add to the existing landing footer in `src/pages/Index.tsx` (replace lines 517–530 with logo + marketing line + `<CopyrightFooter />`).
- Add to `/terms`, `/privacy`, `/news`, `/politicians`, `/politicians/:bioguideId` (web pages with normal scroll).
- Skip on `/demo` and `/feed` mobile full-screen (would break the phone UI). Instead, surface the trademark line inside the in-app Profile screens (`src/demo/screens/ProfileScreen.tsx` and `src/feed/screens/ProfileScreen.tsx`) as small muted text with Terms/Privacy links.

## 4. Confidential Demo Banner — `src/components/ConfidentialDemoBanner.tsx`
- Uses `useSearchParams()`; renders only when `?demo=true` is present (sticky for the rest of the session via `sessionStorage` so internal links don't drop the flag).
- Sticky bar at the very top of the viewport, above all routes:
  > "🔒 Confidential demonstration of CivIQ by Brillionaire Ventures. All concepts, designs, and features are proprietary and protected. © 2026 Brillionaire Ventures. Unauthorized recording, reproduction, or redistribution is prohibited."
- Styled with the secondary/accent token, full-width, non-dismissible.
- Mounted once in `src/App.tsx` inside `BrowserRouter`, above `<Routes>`. A spacer div pushes content down when active.

## 5. Anti-Copycat Deterrents (additive, low-friction)
- **HTML head guard** (`index.html`): add
  - `<meta name="copyright" content="© 2026 Brillionaire Ventures. All rights reserved.">`
  - `<meta name="author" content="Cameron Cannon · Brillionaire Ventures">`
  - `<meta name="robots" content="noai, noimageai">` (asks AI crawlers not to train on the site)
- **`public/robots.txt`**: keep search crawlers, explicitly disallow known AI training bots (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `anthropic-ai`, `PerplexityBot`).
- **`public/humans.txt`** (new): credit Cameron Cannon / Brillionaire Ventures + trademark line.
- **Source-code watermark**: prepend a one-line copyright banner to `src/main.tsx` and `src/App.tsx` only ("/* © 2026 Brillionaire Ventures — CivIQ proprietary. See /terms. */"). Avoid touching every file.
- **Console notice**: in `src/main.tsx`, add a `console.log` styled banner at boot — "CivIQ™ © 2026 Brillionaire Ventures. This is proprietary code. brillionaireventures@gmail.com" — a common deterrent against casual lifting.
- **Right-click + selection on legal pages only** (Terms / Privacy): leave Index/Feed/Demo fully interactive (don't degrade UX or SEO). Add a subtle `select-none` and `onContextMenu` block to the printed legal sections to discourage casual copy/paste of the agreement.
- **Image protection**: keep `og-civiq.png` referenced as-is, but add `draggable={false}` on hero/logo `<img>` tags in `Index.tsx` and `Logo.tsx`.
- **Footer trademark glyph**: render `CivIQ™` (with the ™ symbol) wherever the brand name appears in footers and the new banner.
- **`LICENSE` file** at repo root: "All Rights Reserved · © 2026 Brillionaire Ventures · No license is granted for reuse, redistribution, or derivative works without written permission from Cameron Cannon. Contact: brillionaireventures@gmail.com." (Replaces any implied permissive license.)
- **README.md** addendum: short "Legal" section pointing at `LICENSE`, `/terms`, and the trademark notice.

## 6. Routing & Navigation Hookup
- `src/App.tsx`: import `Terms`, `Privacy`, `CopyrightFooter`, `ConfidentialDemoBanner`. Add `<Route path="/terms">` and `<Route path="/privacy">` above the catch-all.
- `src/pages/Index.tsx`: add `Terms` / `Privacy` text links into the nav (or footer-only — see open question 1).
- In-app Resources surfaces:
  - `src/demo/screens/LearnScreen.tsx`: add a small "Legal" group with Terms / Privacy links (open in new tab).
  - `src/feed/screens/ProfileScreen.tsx`: same Legal group below the Posts section.
  - `src/demo/screens/ProfileScreen.tsx`: append a small footer line with Terms / Privacy links + trademark glyph.

## Open questions
1. **Top-nav links** — add "Terms" / "Privacy" to the marketing top nav on `/`, or footer-only?
2. **Acceptance receipts** — keep client-side only (matches uploaded file), or wire an edge function to actually persist Name/Email/Timestamp to the database for legal recordkeeping?
3. **Demo banner scope** — show on every route when `?demo=true`, including `/demo` and `/feed` phone views (will overlay the phone status bar)? Or marketing pages only?
4. **AI-bot blocking in `robots.txt`** — OK to block `GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `PerplexityBot`, `anthropic-ai`?

## Technical notes
- All new files use semantic Tailwind tokens — no hard-coded colors, no inline styles in committed code (legal page printable styles will be a small scoped print-only `<style>` block).
- No new dependencies. shadcn `Input`, `Checkbox`, `Button` already exist.
- No backend changes unless open question #2 is answered "persist".
- Estimated touch list: **4 new files** (`Terms.tsx`, `Privacy.tsx`, `CopyrightFooter.tsx`, `ConfidentialDemoBanner.tsx`), **1 new repo file** (`LICENSE`), **2 new public files** (`humans.txt`, updated `robots.txt`), **edits** to `App.tsx`, `index.html`, `main.tsx`, `Index.tsx`, `Logo.tsx`, `demo/screens/LearnScreen.tsx`, `demo/screens/ProfileScreen.tsx`, `feed/screens/ProfileScreen.tsx`, `README.md`.

## Out of scope
- Cookie consent modal / GDPR banner.
- DMCA takedown form / abuse intake.
- Lawyer review of final copy (recommended before public launch).
- Auth/account deletion flow.
