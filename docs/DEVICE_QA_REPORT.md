# Device QA report — Zimflix mobile on real phone (2026-12-12)

## Build & install (EAS cloud)
- EAS project: `@mrseannyakutira/zimflix` (ID `224dda87-a144-4c12-9060-daaa7f722cff`), linked via `eas init`.
- Build: **95710593-64a2-4082-a474-42c77ed0436f**, profile `preview`, SDK 58.0.0, status **FINISHED** 2026-12-12T02:21:05Z.
- Artifact: https://expo.dev/artifacts/eas/BGIHnmtFazWI7gEYaDUTflF5Fjew4ClA0r0oc40-hFo.apk (107,692,416 bytes, universal APK, version 0.1.0/1, minSdk 24, targetSdk 36).
- Device: itel S666LN (Android 13, arm64-v8a, 720×1612), wireless adb (paired). Installed via `adb push` + `pm install -r` → **Success**, package `com.zimflix.app` present. (Streamed `adb install` failed twice mid-transfer on wireless drops; push+pm install is the reliable method here.)
- Launch verified: `topResumedActivity = com.zimflix.app/.MainActivity`.

## On-device test results (screenshots captured)
- **Onboarding Step 2 — Interests** ✅ clean render, selectable cards, Continue CTA.
- **Onboarding Step 3 — Account** ✅ guest-first options; honest notice shown: “Accounts are not connected in this build — Supabase project is not configured… Guest mode stays fully usable.”
- **Onboarding Step 4 — Profile** ✅ validation error state (“Add your display name.”), summary card (Language: English; Interests; Theme: Follows system).
- **Home (dark, system theme)** ✅ hero with approved playmark, “A Zimbabwe-first home for stories.”, destinations (Play/Music…), bottom dock (Home/Discover/Shorts/Study/Profile), date + greeting header. Honest pre-launch copy throughout.
- Minor cosmetic note: Home greeting truncated (“Good morning, …”) when display name is not set — verify fallback text.

## Not yet verified on device
- Tab-by-tab screens (Discover/Shorts/Study/Profile) — wireless adb kept dropping when the phone screen locked; needs one awake session.
- Playback (no published content exists), downloads, light theme, rotation, logcat crash scan.

## Why EAS, not local builds (Windows machine findings)
Local Gradle builds failed repeatedly for environment reasons, none in app code:
1. Flaky network (TLS resets to npm/Maven during downloads).
2. NDK 27.1 download corrupted by an interrupted install (fixed by reinstall).
3. Gradle worker-daemon timeouts under extreme machine load/antivirus scanning.
4. Windows MAX_PATH: CMake/Ninja object paths >260 chars (`build.ninja still dirty`, gesture-handler codegen) even from `C:\zf-mobile`; not admin, so LongPathsEnabled registry fix unavailable.
EAS cloud builds (Linux) bypass all four. **Standardise on EAS for builds**; keep local toolchain for adb/device work only.

## Code verification (earlier, unchanged)
`tsc --noEmit` pass · lint clean · vitest 9/9 · expo-doctor 20/20 · `expo export --platform android` pass.

## Git
- `0db6e2e` app · `65a3c8e` docs/runbook/device-qa · `8ac4413` EAS project link.
- No remote configured locally → nothing pushed yet. Push to GitHub when remote is set.

## Next stage (fastest order)
1. **One awake QA session** (10 min): wake phone, keep Wireless debugging page open → capture Discover/Shorts/Study/Profile + Settings + Play empty state + logcat scan. Fix greeting truncation.
2. **Restore Supabase** → set `EXPO_PUBLIC_SUPABASE_URL` + publishable key as EAS preview/production env (never commit secrets) → apply reviewed schema in `docs/supabase-catalogue-schema.sql` alongside existing `waitlist`.
3. **Publish first real content** (rights-cleared titles + one study subject) — start creator verification now, it's the long pole.
4. **Production track**: Play Console app + `--profile production` AAB + final privacy policy (legal review of drafts).
5. Housekeeping: delete local try logs (`build.log`, `build.err.log`) and the `C:\zf-mobile` copy once EAS is the standard path; push repo to GitHub.
