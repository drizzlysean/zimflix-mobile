# Android release pipeline (Phase 6) + website download integration plan (Phase 7)

## EAS today (Inspected + Built + Tested)
- Project: `@mrseannyakutira/zimflix` (`224dda87-a144-4c12-9060-daaa7f722cff`), owner `mrseannyakutira`.
- Profiles (`eas.json`): `development` (dev-client APK) · `preview` (internal APK) ·
  `production` (AAB). `cli.appVersionSource` set to **`remote`** this phase (EAS assigns
  monotonically increasing versionCode server-side; `app.json` seed versionCode = 1).
- **Verified build:** `95710593-64a2-4082-a474-42c77ed0436f`, preview, SDK 58.0.0,
  distribution INTERNAL, git `65a3c8e…`, created 2026-12-12T01:58Z, finished 02:21Z.
  APK (107,692,416 B, sha download via EAS artifact URL) installed on itel S666LN
  (Android 13, arm64-v8a) via wireless adb and launched successfully.
  aapt: `com.zimflix.app` vName 0.1.0 vCode 1, minSdk 24, targetSdk 36, compileSdk 37.
- **Signing:** EAS-managed credentials (auto-generated for preview; stored in Expo
  cloud, never in repo). Production signing identity = same EAS-managed credential set —
  confirm in dashboard before first production build; never commit keystores/passwords.

## GitHub Actions workflow (Implemented locally, NOT published)
`.github/workflows/android-release.yml` (mobile repo root — no remote exists yet, so it
has never run):
- Triggers: push to `main` touching mobile files only (`app.json`, `eas.json`,
  `package*.json`, `src/**`, `assets/**`, workflow) + manual `workflow_dispatch`
  (optional version name + min-supported inputs). Website-only changes cannot trigger it.
- Steps: checkout → Node 22 + `npm ci` → expo-github-action (EXPO_TOKEN secret) →
  submit `preview` build `--non-interactive` → poll `build:view --json` until FINISHED →
  verify versionCode > previous release's (from its `metadata.json` asset) →
  download APK → rename **`zimflix-android.apk`** → SHA-256 → write `metadata.json` →
  `gh release create` (or upload-clobber if tag exists) with notes (commit, build ID, checksum).
- Metadata fields: `version`, `versionCode`, `buildDate` (UTC ISO), `commitSha`,
  `easBuildId`, `apkDownloadUrl`, `releaseNotesUrl`, `sha256`, `minSupportedVersion`.
  Tag format: `android-v<versionName>-<versionCode>`; URLs are constructed predictably
  from repo + tag, so consumers never scrape HTML.
- **Approval gate:** workflow file is committed locally only. No remote, no secrets, no
  release has been published. First run requires: repo remote exists + `EXPO_TOKEN`
  secret set by repo admin + explicit go-ahead.

## Private-repo asset problem (decision needed)
If the mobile repo is **private**, anonymous users cannot download Release assets and
the website must not embed a GitHub token client-side. Options, in preference order:
1. **Public mobile repo** (simplest; code is open-source Expo app — needs your approval
   to set visibility).
2. **Server-side proxy:** Next.js route handler holding `GITHUB_TOKEN` in server env only,
   streaming the asset. Works with private repo; token never reaches browser.
3. **Public artifact mirror:** copy each release APK to a public Supabase Storage bucket
   (or keep using the long-lived EAS artifact URL). Simple, but a second source of truth.
Recommendation: **(2)** if repo stays private; **(1)** if the project is open anyway.

## Website integration plan (Phase 7 — plan only, website untouched this phase)
Inspected: website has **no** download CTA/route/`/api/app-version` yet (grep clean);
nav lives in `lib/site.ts` + components; Vercel-hosted (`middleware.ts`, `.vercel/`).
Proposed (coordinate after repo decision, in website repo):
- `app/download/page.tsx` — QR code (generated server-side, e.g. `qrcode` package or API)
  pointing to the stable `/download/android` URL + install instructions; iOS message:
  “Zimflix for iOS is coming soon” (never serve APK to iOS UA).
- `app/download/android/route.ts` — UA-aware: Android → 302 to latest `zimflix-android.apk`
  (resolved server-side from GitHub latest release / mirror; `Cache-Control` short +
  `stale-while-revalidate`); iOS → redirect `/download?platform=ios`; desktop → `/download`.
- `app/api/app-version/route.ts` — returns `metadata.json` fields (version, versionCode,
  sha256, minSupportedVersion, downloadUrl) with CDN cache headers; graceful 503 JSON
  when no release exists yet. Server-side only; no tokens client-side.
- Homepage/nav CTA “TRY OUR APP” → `/download` (hide/replace with “Coming soon” until
  first release exists).
- unavailable/private handling: if release fetch fails, `/download` shows install
  instructions + “latest build link” (EAS artifact URL) fallback copy — never a broken APK link.
