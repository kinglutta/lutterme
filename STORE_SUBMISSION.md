# LUTTERME Native Store Submission

Production distribution of LUTTERME via the Capacitor-wrapped Android shell
(and the matching iOS shell) to the Google Play Store and Apple App Store.

## Prerequisites

- Capacitor native shell scaffolded (delivered, Phase 9):
  - `capacitor.config.ts` — `appId io.lutterme.gh`, `appName LUTTERME`, `webDir dist`
  - `android/` and `ios/` platform projects synced via `npx cap sync`
- Android release build pipeline (delivered, Phase 10):
  - `.github/workflows/android-release.yml` — builds the release APK on `main` (Node 24)
- Release signing credentials (external, required before submission):
  - Android upload keystore + key alias for Google Play App Signing
  - Apple Developer account + distribution certificate + provisioning profile for iOS

## Android release signing

Signing credentials are **never hardcoded**. They are read from environment
variables in `android/app/build.gradle`:

| Env var | Purpose |
|---|---|
| `ANDROID_KEYSTORE` | Path to the upload keystore (`.jks` or `.keystore`) |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias |
| `ANDROID_KEY_PASSWORD` | Key password |

### Local release build

```bash
export ANDROID_KEYSTORE=/path/to/lutterme-upload.keystore
export ANDROID_KEYSTORE_PASSWORD=...
export ANDROID_KEY_ALIAS=lutterme-upload
export ANDROID_KEY_PASSWORD=...
cd android && ./gradlew assembleRelease
# Output: app/build/outputs/apk/release/app-release.apk
```

### CI release build

The workflow needs **Node.js 24+** because Capacitor CLI 9 requires it. Add these
GitHub repository secrets (Settings → Secrets and variables → Actions):

| Secret | Purpose |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Base64 of the upload keystore, e.g. `base64 -w0 lutterme-upload.keystore` |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias |
| `ANDROID_KEY_PASSWORD` | Key password |

`.github/workflows/android-release.yml` decodes the keystore into a temporary
file, sets `ANDROID_KEYSTORE` to that path, then runs `./gradlew assembleRelease`.
When `ANDROID_KEYSTORE_BASE64` is absent, the job builds a **debug** APK instead
so the native project is still compile-tested and CI stays green. The workflow
runs on push to `main` and on workflow dispatch.

## Google Play Store submission

1. Create the app in Google Play Console (`io.lutterme.gh`).
2. Enable Play App Signing and register the upload certificate fingerprint.
3. Upload the release APK/AAB to an internal test track first.
4. Complete store listing (metadata prepared in `services/storeLaunch.ts`):
   - App name: `LUTTERME`
   - Short description: `Ghana’s Modern News Pulse`
   - Full description, category: News, contact email: `support@lutterme.gh`
   - Privacy policy: `https://kinglutta.github.io/lutterme/privacy`
   - Support: `https://kinglutta.github.io/lutterme/contact`
5. Submit for review; release to production after approval.

## iOS App Store submission (planned)

Requires an Apple Developer account. Steps (not yet credentialed):

1. Open `ios/App/App.xcworkspace` in Xcode.
2. Set bundle ID `io.lutterme.gh`, version/build from `capacitor.config.ts`.
3. Create a distribution certificate and App Store provisioning profile.
4. Archive and upload via Xcode / Transporter.
5. Complete App Store Connect listing using the same metadata as Android.
6. Submit for review.

## Readiness checklist

| Check | Status |
|---|---|
| Capacitor native shell scaffold (iOS + Android) | ✅ Delivered |
| Android release build pipeline | ✅ Delivered |
| Release signing config (env-var based) | ✅ Prepared |
| Android signing credentials | ❌ External — required |
| iOS signing credentials / Apple Developer account | ❌ External — required |
| Store listing metadata | ✅ Delivered (`services/storeLaunch.ts`) |
| Play Store / App Store Connect submission | ⏳ Pending credentials |

## Notes

- The static web build that powers the native shells is deployed to GitHub
  Pages at `https://kinglutta.github.io/lutterme/`.
- Native shells load the bundled `dist/` web assets offline-first; live news
  and RSS feeds are fetched at runtime.
- Do not commit real keystore files, signing passwords, or Apple credentials
  to this repository.
