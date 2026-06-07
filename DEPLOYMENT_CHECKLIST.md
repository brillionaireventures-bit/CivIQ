# Deployment Checklist

## Secrets (Lovable Cloud → Connectors)
- [ ] `NEWSDATA_KEY`
- [ ] `OPENSTATES_KEY`
- [ ] `GOOGLE_CIVIC_KEY` (for ballot-measures)
- [ ] `CONGRESS_API_KEY`
- [ ] `GEOCODIO_KEY`
- [ ] `CENSUS_KEY`
- [ ] `LEGISCAN_KEY`
- [ ] `OPENFEC_KEY`
- [ ] `MAPBOX_TOKEN`

## Edge functions
Functions deploy automatically on Lovable Cloud. No CLI step required.

## Smoke tests
- [ ] `/` loads without console errors
- [ ] Find My Reps returns officials for a valid US zip
- [ ] News feed loads articles
- [ ] Rep IQ page opens for a sample official
