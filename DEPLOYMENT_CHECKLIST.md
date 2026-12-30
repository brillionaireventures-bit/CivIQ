# Deployment Checklist

## Secrets (Supabase → Edge Functions → Secrets)
- [ ] `OPENSTATES_KEY`
- [ ] `GOOGLE_CIVIC_KEY` (for ballot-measures)
- [ ] `CONGRESS_API_KEY`
- [ ] `GEOCODIO_KEY`
- [ ] `CENSUS_KEY`
- [ ] `LEGISCAN_KEY`
- [ ] `OPENFEC_KEY`
- [ ] `MAPBOX_TOKEN`

## Website (Vercel)
Vercel publishes `main` automatically, but has blocked commits whose author is
the `camcannon` GitHub account ("Deployment was blocked"). Merge pull requests
while signed in as `brillionaireventures-bit`. If a merge was blocked, push a
new commit from an allowed author; a blocked build cannot be redeployed.

## Edge functions
Deploy with the Supabase CLI: `supabase functions deploy`.

## Smoke tests
- [ ] `/` loads without console errors
- [ ] Find My Reps returns officials for a valid US zip
- [ ] News feed loads articles
- [ ] Rep IQ page opens for a sample official
