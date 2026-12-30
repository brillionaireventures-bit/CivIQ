# CivIQ release handoff

Status: improved source and generated native projects; not submission-ready.

## Required inputs

1. Original source repository and omitted assets (logo, portraits, store artwork). The public website could not be retrieved in this environment.
2. Your Supabase project URL and publishable key, schema migrations or a schema-only export, and server-side secret configuration. Do not send secret keys in chat.
3. Apple Developer / App Store Connect and Google Play Console accounts, signing configuration, and confirmation of the bundle identifier. Signing and store submission were not performed.

## Finish before a public beta

- Recreate/verify tables and row-level security from the actual backend schema. Deploy and test the supplied functions with least-privilege access, rate limits, and correct CORS for native origins.
- Remove or replace sample votes, news, profiles, claims, and impact summaries. Show record-specific source URLs, dates, and freshness. Verify officials and district matching against authoritative sources.
- Decide whether social posting belongs in the first release. If included, implement real identity, persistence, moderation, report handling, user blocking, and deletion. Current flags and reactions are only local demo state.
- Review the existing privacy/terms text against actual data collection, address/location handling, political-profile data, third-party services, retention, and deletion. Complete App Privacy and Data Safety disclosures based on verified behavior.
- Restore approved icons, splash assets, and portraits. Generated native projects currently contain default template artwork.
- Validate geolocation on devices before enabling it in a release. The current web geolocation path is not a completed native permission implementation; address entry is available.
- Test native back navigation with open dialogs and nested screens, external sources, keyboard behavior, safe areas, large text, VoiceOver/TalkBack, small phones, tablets, slow/offline networks, and app resume.
- Test all live APIs and loading/error/empty states with the actual backend. Check background jobs and quotas.

## Build and submission

1. Run `npm ci`, configure `.env.local`, then run typecheck, tests, and production build.
2. Run `npm run native:sync` to copy the latest web build into both native projects.
3. Open iOS in Xcode on macOS; set signing team and identifiers, review privacy manifests, and archive for TestFlight.
4. Open Android in Android Studio; configure signing and validate target SDK requirements in Play Console, then build an AAB for internal testing. Set `minSdkVersion = 26` in `android/variables.gradle` first; `@capacitor/inappbrowser` needs it. Keep that plugin on 4.x while the app is on Capacitor 8.
5. Prepare accurate screenshots, support/privacy URLs, age/content ratings, and review notes. Complete account-specific testing gates shown in the consoles.
6. Submit only after device and production-data verification. Approval is determined by Apple and Google.

## Policy and platform references

- [Capacitor installation and native project workflow](https://capacitorjs.com/docs/getting-started): supports adding iOS and Android projects to the existing React application.
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/): review completeness, user-generated content safeguards, minimum functionality, privacy, and account deletion where applicable. A native wrapper alone does not establish readiness.
- [Google Play Deceptive Behavior policy](https://support.google.com/googleplay/android-developer/answer/17006354): app behavior and listing claims must be accurate; avoid misleading election information and government affiliation claims.

References checked September 10, 2026. Recheck the consoles' current requirements before submission.

## Verification

Production web build passed. Route splitting moved the map into a separate bundle; a large map-bundle warning remains. See VALIDATION.md for final typecheck and test results. Native scaffolding and web-asset copying succeeded for both platforms. Native compilation, signing, browser visual QA, physical-device testing, backend integration, and store upload have not been performed.
