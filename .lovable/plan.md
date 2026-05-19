# Plan — Precision "Find My Rep" Search

## The accuracy problem

The current `FindMyReps` component takes a **5-digit ZIP only**. That's the same approach house.gov uses, and it has a well-known failure: ~10% of U.S. ZIP codes span more than one congressional district, so ZIP-only lookups return the wrong rep for millions of voters who live near a district boundary.

To beat house.gov on accuracy, we need to accept a **street address** (not just a ZIP) and geocode it to the exact coordinate, then resolve the coordinate to a single congressional district. The U.S. Census Geocoder already does this for free and is what authoritative tools use under the hood.

---

## What changes

### 1. Frontend — `src/components/FindMyReps.tsx` (rewrite)

Replace the single ZIP input with a 3-field address form (still compact, still single-row on desktop):

```
[ Street address                ] [ City   ] [ State ▼ ] [ ZIP ] [ Find ]
```

- **Street** — required, free text, autocomplete `address-line1`, min 3 chars.
- **City** — optional (Census can resolve without it if ZIP is present).
- **State** — required dropdown, 50 states + DC + territories (5 with non-voting delegates).
- **ZIP** — required, 5 digits.
- **"Use ZIP only"** toggle link beneath the form — collapses back to the current ZIP-only UX for users who don't want to share an address. Clearly labels that ZIP-only "may be inaccurate for ~10% of addresses near district borders."
- Browser **Geolocation** button ("Use my current location") — calls `navigator.geolocation`, sends lat/lng to the edge function, which uses the Census coordinate endpoint for an exact district. Most accurate path of all when the user grants permission.
- Validation via `zod` (street ≥3 chars, ZIP `/^\d{5}(-\d{4})?$/`, state ∈ enum).
- Loading skeleton + clear inline error states ("We couldn't match that address — double-check the street number and ZIP" / "This address spans more than one district — please add an apartment or unit number").
- Results unchanged in structure (federal/state/local cards) but with a new precision badge:
  - 🟢 **Exact match** — address geocoded to one district
  - 🟡 **ZIP-only** — single-district ZIP, accurate but not address-verified
  - 🟠 **Split ZIP** — multiple districts possible; shows the dominant one + a "Not your rep?" link that re-prompts for full address

### 2. Edge function — `supabase/functions/civic-api/index.ts` (extend)

Already has `geocodeAddress`, `censusByCoords`, and `zipLookup`. Three concrete improvements:

1. **Structured address mode.** Accept `street`, `city`, `state`, `zip` separately and call the Census **`addressbatch`/`address`** endpoint (`https://geocoding.geo.census.gov/geocoder/geographies/address`) which is more accurate than `onelineaddress` because it uses parsed parts. Falls back to `onelineaddress` if the structured call returns no match.
2. **Lat/lng mode.** Accept `lat` + `lon` (from browser geolocation) and call `censusByCoords` directly — bypasses any address ambiguity entirely.
3. **Split-ZIP detection.** When the input is ZIP-only, query the Census `geographies/zipcodetabulationarea` endpoint and count distinct CDs intersecting that ZCTA. If `count > 1`, return `{ precision: "split_zip", possibleDistricts: [...] }` and let the frontend display the disclosure + prompt for address. Cache this per-ZIP in the edge function memory for 24 h.
4. **Response envelope.** Always include `{ precision: "exact" | "zip_single" | "split_zip" | "coords", matchedAddress, state, district }` so the UI can show the right badge.

No new external API calls — Census Geocoder is keyless and free. Geocodio (already in secrets) stays available as an automatic fallback if Census 5xx's.

### 3. Optional address autocomplete — `MAPBOX_TOKEN` (already in secrets)

Use Mapbox Geocoding for **type-ahead suggestions** in the street field (US-only, address-level). Submitting still re-geocodes through Census for the authoritative district match — Mapbox is purely UX sugar so users don't typo. New file: `src/components/AddressAutocomplete.tsx`. If `MAPBOX_TOKEN` ever isn't available, the input gracefully degrades to a plain text field.

### 4. Telemetry table (optional, useful)

New `lookup_logs` table (anon insert, no public read) capturing `input_type` (`address`/`zip`/`coords`), `precision`, `state`, `district`, `ts`. Lets you measure how often ZIP-only is wrong vs address mode is right. RLS: insert-only for anon, no select for anon — same pattern as the `emails` table.

---

## Files

**New:**
- `src/components/AddressAutocomplete.tsx` — Mapbox-backed type-ahead street input.
- `src/hooks/useGeolocation.ts` — wraps `navigator.geolocation` with a permission UX.

**Modified:**
- `src/components/FindMyReps.tsx` — address form, mode toggle, precision badge, geolocation button.
- `src/data/apiConfig.ts` — `fetchRepresentativesByAddress({ street, city, state, zip })` + `fetchRepresentativesByCoords(lat, lon)`. Existing `fetchRepresentativesByZip` stays for the toggle.
- `supabase/functions/civic-api/index.ts` — structured-address + coords inputs, split-ZIP detection, new response envelope.

**Migration (optional):**
- `lookup_logs` table with anon insert RLS.

---

## Verification

1. **Split ZIP test** — `30303` Atlanta spans GA-5 and a sliver of GA-6. ZIP-only returns the dominant district + a "Not your rep?" prompt; entering a real GA-6 street address resolves to Rich McCormick instead of Nikema Williams.
2. **Exact match** — `725 Boulevard SE, Atlanta, GA 30312` returns GA-5 / Nikema Williams with the 🟢 Exact badge.
3. **Geolocation** — clicking "Use my current location" while in the Atlanta office returns the same GA-5 result via coordinate path.
4. **Bad address** — `1 Nowhere Street, Atlanta, GA 30303` shows the inline "we couldn't match that address" error, not a wrong rep.
5. **DC, PR, territories** — `1600 Pennsylvania Ave NW, Washington, DC 20500` returns the DC non-voting delegate; `San Juan, PR 00901` returns the resident commissioner.

---

## Open question

**Mapbox autocomplete — yes or no?** It costs nothing in your account (token is already there) and removes the #1 source of typos, but it does add one third-party network call per keystroke (debounced). If you'd rather keep the form plain to minimize external calls, I'll skip the autocomplete component and just ship the structured address + geolocation paths.

Reply "go" (or "go, skip autocomplete") and I'll build it.
