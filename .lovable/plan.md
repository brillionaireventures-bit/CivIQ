# Landing Page Update Plan

Six self-contained additions to `src/pages/Index.tsx` (and a few new files). No demo, library, or feed pages are touched.

---

## 1. App Store + Google Play badges (above the fold)

**File:** `src/pages/Index.tsx` — hero CTA row (currently "Open CivIQ Feed" + "Try the full app demo").

Add a new row directly under the existing CTA buttons:

- Standard **Apple App Store** black badge (SVG) wrapped in `<a href="#" aria-label="Download on the App Store">`.
- Standard **Google Play** badge (SVG) wrapped in `<a href="#" aria-label="Get it on Google Play">`.
- Both link to `#` placeholders with a `data-placeholder="true"` attribute so they're easy to find/replace later.
- Side by side, ~48px tall, gap-3, wraps on mobile.

**New files:**
- `src/assets/app-store-badge.svg` — official Apple "Download on the App Store" badge (black).
- `src/assets/google-play-badge.svg` — official Google Play "Get it on Google Play" badge.

Imported as ES6 image imports and rendered with `<img>`.

---

## 2. Email capture (below hero)

**New section** inserted in `Index.tsx` between the HERO (`</section>` around line 209) and the SOCIAL PROOF MARQUEE.

UI:
- Centered card, max-w-xl, `bg-card` border.
- Heading: "Get notified when CivIQ launches on your device."
- Single email input + "Stay Informed" button using `bg-accent text-accent-foreground` (gold token already in design system).
- Inline success state ("You're on the list — we'll email you at launch.").
- Validation via `zod` (`z.string().trim().email().max(255)`).

**New file:** `src/components/LaunchNotifyForm.tsx` — handles state, validation, Supabase insert, toast/success.

**Backend (Supabase migration):**
```sql
create table public.emails (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'landing_launch_notify',
  created_at timestamptz not null default now()
);
alter table public.emails enable row level security;
-- Public can insert (waitlist signup), nobody can read from client
create policy "anyone can join waitlist"
  on public.emails for insert to anon, authenticated
  with check (email is not null);
-- No SELECT policy → reads are blocked for anon/authenticated; service role only.
```

Insert uses the existing `supabase` client. Duplicates are caught and shown as "You're already on the list."

---

## 3. Social media icons in footer

**File:** `src/components/CopyrightFooter.tsx` — add a row of 4 icon links above the existing copyright/legal row.

- TikTok, Instagram, LinkedIn, Twitter/X — using `lucide-react` icons (`Instagram`, `Linkedin`, `Twitter`) plus a small inline SVG for TikTok (no Lucide TikTok icon).
- Each is `<a href="#" target="_blank" rel="noopener noreferrer" aria-label="...">` with `#` placeholder URLs (TODO comment noting the user will provide handles).
- 36px touch targets, muted color → foreground on hover.

---

## 4. Footer navigation

Same file (`CopyrightFooter.tsx`). Replace the existing 3-link row with a 5-link row:

- **About** → `#about` (anchor scrolls to the new About section on `/`)
- **Press** → `/press` (new stub route, see note below)
- **Terms of Service** → `/terms` (already exists)
- **Privacy Policy** → `/privacy` (already exists)
- **Contact** → `mailto:brillionaireventures@gmail.com` (keeps existing behavior)

**New file:** `src/pages/Press.tsx` — minimal stub page ("Press inquiries: brillionaireventures@gmail.com — full press kit coming soon"). Route added in `src/App.tsx`.

(`/terms` and `/privacy` already render from `src/pages/Terms.tsx` and `src/pages/Privacy.tsx`, so the URLs `civiqforus.com/terms` and `civiqforus.com/privacy` already work.)

---

## 5. About section (between Features and Footer)

**New section** in `Index.tsx` with `id="about"`, placed after the existing FEATURES/competition/ASK sections and before `<CopyrightFooter />`.

Layout (2-column on md, stacked on mobile):
- **Left:** circular photo placeholder, 200×200, `bg-muted` with initials "CC" — labeled `alt="Cameron Cannon, Founder of CivIQ"`. (No image generated; the user said placeholder.)
- **Right:**
  - Name: **Cameron Cannon**
  - Title: **Founder & CEO**
  - Bio (2 sentences): "Cameron founded CivIQ to give Gen Z the civic tools their generation actually deserves. He's building the first mobile-native home for vote tracking, nonpartisan news, and civic education — from Atlanta."
  - Small caption row: "Built in Atlanta, GA · Brillionaire Ventures LLC"

Uses existing `bg-card`/`border-border` tokens. No new components — inlined in `Index.tsx`.

---

## 6. JSON-LD WebApplication schema

**File:** `index.html` — add a second `<script type="application/ld+json">` block in `<head>` (the existing block has none right now). Sitewide is fine — landing page is `/` and crawlers see it as the home document.

```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "CivIQ",
  "url": "https://civiqforus.com",
  "applicationCategory": "GovernmentApplication",
  "operatingSystem": "iOS, Android, Web",
  "description": "The first mobile app combining real-time vote tracking, nonpartisan news, and civic education for the 52 million Gen Z voters who deserve better tools.",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
  "creator": { "@type": "Organization", "name": "Brillionaire Ventures LLC" }
}
```

No `react-helmet-async` needed — this is sitewide and static.

---

## File list

**New:**
- `src/components/LaunchNotifyForm.tsx`
- `src/pages/Press.tsx`
- `src/assets/app-store-badge.svg`
- `src/assets/google-play-badge.svg`

**Modified:**
- `src/pages/Index.tsx` — add store badges in hero, email form section, About section.
- `src/components/CopyrightFooter.tsx` — add social icons row + replace footer nav with 5 links.
- `src/App.tsx` — register `/press` route.
- `index.html` — add WebApplication JSON-LD block.

**Supabase migration:** create `emails` table with RLS (insert-only for anonymous, no public reads).

---

## Open items needing your confirmation

1. **Founder bio wording** — I drafted two sentences above. Want to swap in your own copy, or use that draft?
2. **Founder photo** — placeholder circle with "CC" initials is fine for now, correct? Or generate a styled illustrated avatar?
3. **Social handles** — placeholder `#` links for TikTok / IG / LinkedIn / Twitter, you'll fill in URLs later — confirm?
4. **Press page** — stub with just an email, or skip the page entirely and point "Press" to `mailto:` like Contact?

Reply "go" (or with answers to any of the above) and I'll ship it.
