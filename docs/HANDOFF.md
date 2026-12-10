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

1. **Supabase project unreachable.** `vqsulwwcrirxbymdhdul.supabase.co` did not
   resolve during development (DNS/HTTP 000). Restore/activate the project,
   then set `EXPO_PUBLIC_SUPABASE_URL` +
   `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (publishable key only) and apply
   `docs/supabase-catalogue-schema.sql` after joint review with the launch-site
   team. The existing `waitlist` table/RLS must be preserved.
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
