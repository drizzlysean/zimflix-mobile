# Android release pipeline

**Date:** 14 December 2026

**Status:** Workflow implemented in the repository; **not yet executed remotely**. No APK has been published to GitHub Releases.

## EAS setup

- Expo account/owner: `mrseannyakutira`
- EAS project: `@mrseannyakutira/zimflix` (`224dda87-a144-4c12-9060-daaa7f722cff`)
- Android package: `com.zimflix.app`
- `app.json` seed version `0.1.0`, seed versionCode `1`
- `eas.json` uses `cli.appVersionSource: "remote"`, so EAS assigns monotonically increasing versionCodes server-side.
- Profiles:
  - `development` — development client APK
  - `preview` — internal APK
  - `production` — Play Store AAB
  - `production-apk` — internal signed APK used by the GitHub release workflow
- Signing: EAS-managed credentials. Existing credentials are reused because every profile uses the same Android package; no keystore or password is stored in this repository. The EAS signing identity could not be inspected locally without Expo credentials.

**Known EAS build:** `05fb1723-ed4f-4d93-99f2-0f2f31c81bc9` (preview, build 2, versionCode 1) FINISHED; its APK was downloaded but on-device verification of build 2 was deferred. An earlier preview build was installed and launched on an itel S666LN (Android 13).

## GitHub Actions workflow

`.github/workflows/android-release.yml`

**Triggers**

- Push to `main` when `app.json`, `eas.json`, `package.json`, `package-lock.json`, `src/**`, `assets/**`, or the workflow itself changes.
- Manual `workflow_dispatch` with optional `version_name` and `min_supported_version`.

**Guard**

The job only runs when the repository variable `ANDROID_RELEASE_ENABLED` is `true`. Until then, runs are skipped rather than failing for missing credentials.

**Required configuration**

- Repository secret `EXPO_TOKEN` (Expo access token).
- Repository variable `ANDROID_RELEASE_ENABLED=true`.

**Steps**

1. Checkout, Node 22, `npm ci`.
2. Set up EAS CLI with `EXPO_TOKEN`.
3. Resolve the version name and the previous release’s versionCode from the latest `zimflix-android-release.json` asset.
4. Submit an EAS `production-apk` build non-interactively.
5. Poll `eas build:view` until FINISHED; fail on ERRORED/CANCELED.
6. Enforce `versionCode > previous versionCode`.
7. Download the APK and rename it `zimflix-android.apk`.
8. Verify with Android build tools: package `com.zimflix.app`, versionName and versionCode match the EAS build, and `apksigner` confirms a valid signature. The signer certificate SHA-256 is recorded.
9. Compute SHA-256 and APK size, then write `zimflix-android-release.json`.
10. Publish a GitHub Release only after verification:
    - `zimflix-android.apk`
    - `zimflix-android-release.json`

**Tag:** `android-v<versionName>-<versionCode>`

**Manifest contract** (consumed by the website):

```json
{
  "version": "0.1.0",
  "versionCode": 1,
  "platform": "android",
  "releaseDate": "2026-12-14",
  "downloadUrl": "https://github.com/.../releases/download/<tag>/zimflix-android.apk",
  "releaseNotesUrl": "https://github.com/.../releases/tag/<tag>",
  "sha256": "<actual sha256>",
  "minimumSupportedVersion": "0.1.0"
}
```

The real manifest also carries `buildDate`, `commitSha`, `easBuildId`, `apkSizeBytes`, `signatureVerified` and `signerCertificateSha256`. Values above are illustrative; nothing is pre-filled.

## Website integration

The Zimflix website resolves releases from `drizzlysean/zimflix-mobile` by default (`GITHUB_RELEASES_REPO` can override):

- `/download` — Android/iOS/desktop experience
- `/download/android` — redirects to the latest APK or returns 503 when none exists
- `/api/app-version` — returns `available:false` until a valid release exists

Responses are cached for 300 seconds.

## To produce the first release

1. Add `EXPO_TOKEN` as a repository secret (never commit it).
2. Set the repository variable `ANDROID_RELEASE_ENABLED=true`.
3. Run the workflow manually or push a qualifying change to `main`.
4. Confirm the run passes APK verification.
5. Install the release APK over the previous signed build and confirm Android accepts the update.
6. Confirm the website endpoints switch from unavailable to the new version.

## Not yet done

- No remote workflow run.
- No GitHub Release or APK asset.
- Signing credentials not independently inspected; no update-over-install test for the new release.
- QR download code is not implemented on the website; desktop offers a direct link and copy-link action.
