# Kindependence

Consent-based family location and safety companion: a Capacitor Android app over a TypeScript and Vite web app, in an npm workspace (`app`). It speaks the same circle-of-trust wire protocol as another family-safety app, so mixed circles work for beacons, SOS, check-in, pickup and dropped pins, and adds its own family-logistics rules (BROOD, a pure module in `app/src/brood`). Needs: an Android phone (Capacitor app) or a browser for development; Node.js 24+ to build from source. Nostr relays and a Signet app sign-in. No money. The app creates a separate device key and never holds the family's identity keys. Android is the only native target; the browser build is a development preview.

## Build & Test

| Command | Purpose |
|---------|---------|
| `nvm use` | Select Node 24 (`.nvmrc`) |
| `npm ci` | Install dependencies (the README Quickstart sets a temporary git URL rewrite so public GitHub dependencies install over HTTPS) |
| `npm run -w app dev` | Vite dev server |
| `npm run build` | Build the app workspace |
| `npm test` | Run vitest in the app workspace |
| `npm run typecheck` | Type-check the app workspace |
| `npm audit --omit=dev --audit-level=high` | Dependency audit (CI) |
| `npx cap sync android` | Sync web build into the Android project (run in `app/`) |
| `./gradlew :app:testDebugUnitTest :app:assembleDebug :app:lintDebug --console=plain` | Android unit tests, debug build and lint (run in `app/android`; JDK 21 and Android SDK) |

CI runs `npm ci`, `typecheck`, `test`, `build`, the audit, `npx cap sync android` and the Gradle line above. Run typecheck, test and build before proposing a change; Android bridge changes also need `./gradlew testDebugUnitTest` and device testing.

## Structure

```
app/src/            TypeScript sources with *.test.ts beside each module (beacons, circles, journey, pickup, safety, places, signin, store, ...)
app/src/brood/      BROOD family-logistics protocol (pure; own README and LICENSE)
app/android/        Capacitor Android project, home-screen widget, RELEASE_SIGNING.md
app/compatibility/  Compatibility material for the shared wire protocol
sites/kindependence Static marketing site (deployed by workflow)
docs/BROOD.md       BROOD documentation
vendor/             Checked-in SDK snapshot (see vendor/README.md)
```

## Conventions

- British English in prose and comments.
- User-facing copy is neutral and trust-first ("left safe area", never "breach", "violation" or "tracking"). Wire signal types keep their original names underneath.
- Map precision is honest: a coarse fix draws as its geohash cell, never as a pin standing for a location nobody disclosed.
- Muting and pinning are viewing preferences only and never change what is shared.
- Use synthetic identities, contacts and locations in tests, fixtures and reports.
- Build-time overrides: `VITE_DEFAULT_RELAY`, `VITE_TILE_URL`, `VITE_TILE_ATTRIBUTION`.

## Key Files

| File | Purpose |
|------|---------|
| `app/src/main.ts`, `app/src/app.ts` | Entry and app shell |
| `app/src/flock-compatibility-vectors.test.ts`, `app/src/flock-pin-vectors.test.ts` | Wire-compatibility vectors |
| `app/src/brood/` | Agreements, approvals and family policy rules |
| `app/capacitor.config.ts` | Capacitor configuration |
| `app/android/RELEASE_SIGNING.md` | Release signing procedure (key lives outside the repo) |
| `PRIVACY.md`, `SECURITY.md` | Data handling and reporting |

## Common Pitfalls

- Do not commit a release keystore, passwords or signing properties. No release key exists in the repo; `assembleDebug` needs none. Do not run the signed-release workflow.
- Relay acceptance of an SOS does not mean a guardian has read it; keep copy honest about that.
- Do not break wire compatibility: shared signal types and location format must still interoperate. BROOD signal types must stay ignorable by clients that do not know them.
- `nostr-tools` is pinned to 2.23.9 (root `overrides` and the app). Git dependencies are pinned to commits. Do not float either.
- `signet-login` is a checked-in tarball in `vendor/`; changing it needs the procedure in `vendor/README.md`.
- Camera and geolocation browser tests need a secure context (HTTPS or localhost).
