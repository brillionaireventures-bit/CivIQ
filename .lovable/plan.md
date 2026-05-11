## Goal

Replace the four `// TODO: paste content here` stubs in `src/data/library/` with reasonable, editable default datasets. Pages already consume these exports (`PRESIDENTS`, `CURRENT_CABINET`, `SUPREME_COURT_JUSTICES`, `FOUNDING_DOCUMENTS`, `US_HISTORY_EVENTS`, `POLICIES`), so I'll keep the existing export names and flesh out the shapes.

## Sources

- **Presidents & Cabinet:** whitehouse.gov, Library of Congress "Presidents of the United States" guide
- **Supreme Court:** supremecourt.gov
- **Founding Documents:** archives.gov (National Archives)
- **Timeline:** Library of Congress "Today in History," history.com
- **Policies:** congress.gov, govtrack.us, federalregister.gov for landmark legislation

All entries will be conservative, fact-checked summaries with `sourceUrl` fields so you can verify and edit.

## Files to modify

### 1. `src/data/library/presidents.ts`

Expand the existing types and populate:

- `PRESIDENTS` — all 47 presidents (Washington → Trump #47), each: `{ number, name, party, termStart, termEnd, vicePresident, birthYear, deathYear, homeState, notableFor }`
- `CURRENT_CABINET` — ~24 current Trump-2 cabinet positions (Sec. State, Treasury, Defense, AG, Interior, Agriculture, Commerce, Labor, HHS, HUD, Transportation, Energy, Education, VA, DHS + Cabinet-rank: WH Chief of Staff, USTR, DNI, EPA, OMB, SBA, UN Ambassador, CEA Chair)
- `SUPREME_COURT_JUSTICES` — all 9 current justices (Roberts CJ, Thomas, Alito, Sotomayor, Kagan, Gorsuch, Kavanaugh, Barrett, Jackson) with appointer + year

### 2. `src/data/library/foundingDocuments.ts`

Replace `unknown[]` with a typed `FoundingDocument` interface and ~6 entries:

- Declaration of Independence (1776)
- Articles of Confederation (1781)
- U.S. Constitution (1787)
- Bill of Rights (1791)
- Federalist Papers (1787–88)
- Emancipation Proclamation (1863)

Each: `{ id, title, year, author, summary (2–3 sentences), significance, sourceUrl (archives.gov) }`

### 3. `src/data/library/usHistory.ts`

Typed `HistoryEvent` interface with ~40 milestone events spanning 1607–2025 in five eras:

- Colonial & Founding (1607–1789): Jamestown, Mayflower Compact, French & Indian War, Declaration, Constitution
- Early Republic & Expansion (1790–1860): Louisiana Purchase, War of 1812, Monroe Doctrine, Trail of Tears, Mexican-American War
- Civil War & Reconstruction (1861–1877)
- Industrial, Progressive, World Wars (1878–1945): transcontinental railroad, women's suffrage, Great Depression, Pearl Harbor, D-Day
- Modern era (1946–2025): Cold War milestones, Civil Rights Act, moon landing, 9/11, 2008 crisis, COVID

Each: `{ year, title, era, summary, significance }`

### 4. `src/data/library/policies.ts`

Typed `Policy` interface with ~20 landmark federal laws:
Social Security Act (1935), GI Bill (1944), Civil Rights Act (1964), Voting Rights Act (1965), Medicare/Medicaid (1965), Clean Air Act (1970), Title IX (1972), Endangered Species Act (1973), ADA (1990), Patriot Act (2001), No Child Left Behind (2002), Dodd-Frank (2010), ACA (2010), CARES Act (2020), Infrastructure Act (2021), CHIPS Act (2022), Inflation Reduction Act (2022).

Each: `{ id, title, year, signedBy, category (civil-rights | healthcare | economic | environment | security | education), summary, sourceUrl }`

## Files NOT changing

- No page components edited — they already render whatever the data files export, and the richer shapes are additive.
- No routes, no edge functions, no styling.

## After implementation

You can edit any field directly in the four data files. If a richer field (e.g. `imageUrl`, `fullText`) is needed later, just extend the interface — pages will pick it up.

## Open questions

1. Scope check: ~47 presidents + ~24 cabinet + 9 justices + 6 documents + 40 timeline events + 20 policies. Want me to go bigger (e.g. all 100+ landmark laws), smaller, or this size?
2. For the cabinet, should I default to the **current administration (Trump #47, 2025–)** or leave cabinet empty and let you fill in?

- When using the WHite House data, do not use any suggestive language that my hyperbolize, overexaggerate, declare falsehoods, or mislead. Use unbiased data and facts. The same goes for the other sources.
- &nbsp;