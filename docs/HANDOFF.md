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
2. **No local Android toolchain.** The dev machine has no JDK, Android SDK,
   adb or emulator, so no local APK/device install was possible. Use EAS
   (`eas.json`: `preview` APK / `production` AAB) and test on a physical
   Android device. This also means on-device playback is unverified — the
   player code follows the SDK 58 expo-video/expo-audio APIs exactly.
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

1. Restore Supabase; set env vars for EAS profiles (never commit secrets).
2. Apply reviewed schema; publish first real titles via the web admin.
3. `eas build -p android --profile preview`; test on a real device
   (install, onboarding, auth, playback, downloads, rotation).
4. Add a CI job: `tsc --noEmit`, `vitest run`, `expo export` smoke build.
5. Legal review before treating draft terms/privacy as final.
