# Mobile handoff — status, blockers, next steps

## What exists

A complete Expo SDK 58 / RN 0.88 / TypeScript app in `apps/mobile`:

- Onboarding (welcome → language en/sn/nd → interests → account choice → profile)
  and full Supabase auth (sign-in, register, verify-email, forgot/reset password,
  PKCE + chunked SecureStore sessions). Guest mode is first-class.
- Bottom dock tabs: Home, Discover, Shorts, Study, Profile.
- Destinations: Play (list + detail + episodes), Music, Voices, Sports
  (recorded only), Market (list/detail/cart, checkout deliberately disabled),
  Study (real ZIMSEC/Cambridge curriculum tree, local progress, lessons),
  Library, Watchlist, Downloads, Notifications, Settings (8 sub-screens),
  Creator Studio (local drafts only, publishing disabled), legal drafts.
- Players: expo-video with custom controls (seek, ±10s, rate, mute, fullscreen,
  resume/progress persistence) and expo-audio background playback. Neither
  invents a source — missing media shows an honest empty state.
- Honest empty states everywhere: with no published catalogue rows the app
  shows premium “nothing published yet” surfaces, never fabricated content,
  metrics, prices or orders.

## Blockers (need owner/devops action)

1. **Supabase project is ONLINE but schema not applied (updated 2026-12-12).**
   `vqsulwwcrirxbymdhdul.supabase.co` resolves and Auth/REST respond; however all
   tables (`waitlist_signups`, `profiles`, `content`, …) return PostgREST 404 —
   the migrations in the website repo were authored but never applied remotely.
   Next: dashboard check + backup, apply `202611190001` then `202612100001`
   (review: `docs/DATABASE_SCHEMA_REVIEW.md`), set `EXPO_PUBLIC_SUPABASE_URL` +
   publishable key in EAS env. Do NOT apply `docs/supabase-catalogue-schema.sql`
   (superseded mobile proposal). See `docs/SUPABASE_INTEGRATION_PLAN.md`.
2. **Local Android toolchain exists — use it.** Correction to earlier notes:
   this machine has a full Android SDK (`%LOCALAPPDATA%\Android\Sdk`: adb,
   platforms 34–37, build-tools 35/36) and Android Studio's bundled JDK
   (`C:\Program Files\Android\Android Studio\jbr`, OpenJDK 25) — they were
   simply not on PATH / had no env vars set. USB device testing works:
   `scripts/device-qa.ps1` builds, installs and launches on the connected
   phone (Galaxy A15 verified). Gradle 9.4.1 (template) runs on the JBR 25.
   On-device playback QA is therefore possible via local debug builds;
   EAS (`eas.json`: `preview` APK / `production` AAB) remains the release path.
3. **No Expo account credentials** were available in this environment, so no
   EAS cloud build was submitted. Run `eas login` + `eas build -p android
   --profile preview` from a logged-in machine.
4. **Content pipeline absent:** no published titles/tracks/lessons/products,
   no media storage buckets, no transcoding/HLS packaging, no payment provider.
   Downloads support direct authorised files only (HLS is rejected honestly).

## Deliberately not implemented (would require fabrication or infra)

- Checkout/payments, creator payouts, virtual gifts, live sport streaming,
  data zero-rating, fake seed catalogue data, simulated orders/metrics.

## Suggested next sequence

1. Restore Supabase; set env vars (never commit secrets). See `docs/ROADMAP.md`
   for the fastest ordered path and `docs/LAUNCH_RUNBOOK.md` for commands.
2. Apply reviewed schema; publish first real titles via the web admin.
3. Device QA via `scripts/device-qa.ps1` (local USB build, Galaxy A15);
   then `eas build -p android --profile preview` for wider testers.
4. Add a CI job: `tsc --noEmit`, `vitest run`, `expo export` smoke build.
5. Legal review before treating draft terms/privacy as final.

## Addendum — Phase: Supabase restoration & release pipeline prep (2026-12-12)

Labels: **Inspected** repo/EAS/Supabase reachability · **Implemented** mobile data-layer
remap to platform_core + auth metadata/preferences sync + GitHub Actions workflow
(local file) + `eas.json` remote versioning · **Built/Tested** EAS preview build
`95710593…` installed + launched on itel (Android 13) · **Applied remotely: nothing** ·
**Published: nothing** · **Pending approval:** migration application, repo remote/push,
EXPO_TOKEN secret, release publication, website download integration.

- Repository structure: two sibling repos (website `zimflix-site` →
  `kayslameck5/zimflix`; mobile nested own repo, no remote). Recommendation: separate
  `zimflix-mobile` repo. See `docs/REPOSITORY_ARCHITECTURE.md`.
- Supabase: host healthy, Auth OK, **tables absent remotely** (migrations unapplied).
  Waitlist table is `waitlist_signups` (insert-only RLS) — preserve verbatim.
- Schema: website `platform_core.sql` is authoritative; mobile proposal superseded.
  Open decisions: catalogue GRANT completeness, `tracks.album_id` FK, lesson-progress
  sync, storage buckets, public-profile exposure. See `docs/DATABASE_SCHEMA_REVIEW.md`.
- EAS/signing: preview build verified (v0.1.0/1, internal distribution, EAS-managed
  credentials). Workflow prepared at `.github/workflows/android-release.yml`;
  private-repo asset access needs a decision (public repo vs server-side proxy vs mirror).
  See `docs/ANDROID_RELEASE_PIPELINE.md`.
- Smallest next actions (yours): confirm dashboard project status → approve migration
  application in staging → decide GitHub remote + repo visibility → set EXPO_TOKEN.
  Mine after that: apply/stage migrations, set EAS env, rebuild, retest on device,
  then website download integration in the web repo.

## Addendum 2 — Applied & verified (2026-12-12, later)

- **Migrations applied remotely** via dashboard SQL Editor (exact file bytes verified by
  SHA-256 `5C48D131…93F`): `waitlist_signups` pre-existed (0 rows, preserved);
  `platform_core` applied successfully (“Success. No rows returned”).
- **Data API exposure fixed:** only `albums` was exposed initially; enabled all 25
  public tables (25/25) and saved. PostgREST schema reload forced via `notify pgrst`.
  One targeted fix applied: `GRANT SELECT ON public.profiles TO anon` (42501 observed).
- **REST verified:** all 25 tables return HTTP 200 with the publishable key (empty
  arrays — no fabricated rows). Auth settings endpoint OK. Project status: Healthy.
- **Mobile code:** data layer remapped to platform_core + auth metadata/preferences
  sync; typecheck/lint clean, tests 13/13. Commit `c686279`.
- **GitHub:** mobile pushed to **drizzlysean/zimflix-mobile** (public, `main`).
  Release workflow triggered on that push and failed immediately — expected until
  repo secret `EXPO_TOKEN` is set (no credentials committed).
- **EAS env set** (preview + production): `EXPO_PUBLIC_SUPABASE_URL`,
  `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (plaintext visibility — publishable by design).
- **Build 2** `05fb1723-ed4f-4d93-99f2-0f2f31c81bc9` (preview, remote versioning
  initialized at versionCode 1) FINISHED; APK downloaded locally
  (`C:\zf-mobile\zimflix-preview2.apk`). On-device install/connected verification
  **deferred by user decision** (wireless adb skipped this session); phone still runs
  build 1. Install build 2 any time via `scripts/device-qa.ps1` or `adb push` + `pm install`.
- **Pending:** EXPO_TOKEN secret → first workflow release; content publishing
  (rights-cleared) → storage buckets; website download integration (web repo);
  production AAB + Play Console.
