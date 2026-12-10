# Zimflix Mobile

Android-first (iOS-ready) Expo / React Native app for Zimflix — the pre-launch
Zimbabwe-first streaming, study, music, voices, recorded-sport and marketplace
experience.

> **Pre-launch honesty rule:** this build never invents titles, creators,
> viewers, ratings, prices, orders or launch dates. Catalogue surfaces show
> premium empty states until real, published, rights-cleared content exists.
> Streaming, monetisation, marketplace checkout, virtual gifts, creator payouts
> and data zero-rating are **not live**.

## Stack

- Expo SDK 58 · React Native 0.88 · React 19 · TypeScript (strict)
- Expo Router (file-based, typed routes) · Reanimated 4 · Gesture Handler
- TanStack Query · Zustand (AsyncStorage-persisted) · Supabase JS (PKCE auth,
  chunked SecureStore sessions)
- expo-video (custom controls) · expo-audio (background) · expo-image ·
  expo-file-system (legacy download API) · expo-notifications · NetInfo

## Run it

```bash
npm install
cp .env.example .env   # optional — empty values = local preview mode
npx expo start         # then press a for Android / w for web preview
npx tsc --noEmit       # typecheck
npm run test           # vitest unit tests
npx expo export --platform android  # JS bundle smoke test (no JDK needed)
```

Android builds use EAS (see `eas.json`): `preview` produces an internal APK,
`production` an app-bundle. A local JDK/Android SDK is **not** required for
EAS cloud builds, but running on a device still needs Expo Go or a dev build.

## Environment

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable (anon) key **only** |
| `EXPO_PUBLIC_APP_ENV` | `development` / `preview` / `production` (set by EAS) |

Never put a service-role key, Resend key or webhook secret in an
`EXPO_PUBLIC_*` variable. With no values set, the app runs in an honest
**local preview mode**: guest browsing, on-device library, and clear notices
instead of fake data.

## Project layout

```text
src/
  app/            Expo Router routes (tabs, onboarding, auth, app, player, audio)
  components/     brand, media players, navigation dock, UI system
  data/           study curriculum catalogue, destinations/categories (no fake content)
  features/       onboarding + auth shells
  hooks/          haptics/motion, network status, backend health
  lib/            i18n (en/sn/nd), formatting, Supabase, secure storage, notifications
  providers/      query client, theme, auth
  services/       catalogue fetchers/mappers, downloads
  store/          persisted Zustand app store
  theme/          Zimflix v1.3 tokens (forest/emerald/lime + flag accents + gold)
  types/          app + content models
assets/brand/     approved v1.3 playmark + wordmarks (never redrawn)
assets/images/    generated launcher/adaptive/splash/notification icons
docs/             handoff notes + proposed Supabase schema (NOT yet applied)
scripts/          brand-asset generator (sharp)
```

## Brand assets

`assets/brand/playmark.png` is the exact approved gold Zimbabwe Bird artwork.
Launcher, adaptive, splash, favicon and notification icons are generated from
it by `scripts/generate-brand-assets.mjs` — resampled, never redrawn. Re-run
after replacing the source art:

```bash
node scripts/generate-brand-assets.mjs
```

## Backend status

The configured Supabase host (`vqsulwwcrirxbymdhdul.supabase.co`) did not
resolve during development, so auth/catalogue calls degrade gracefully and
Settings → About reports the real connection state. The proposed catalogue
schema (publish-gated RLS, no engagement counters) lives in
`docs/supabase-catalogue-schema.sql` and must be reviewed with the launch-site
team before applying — it does not touch the existing waitlist table.

## Verification performed

- `npx tsc --noEmit` — passes.
- Vitest unit tests (`npm run test`) — formatting, curriculum data, i18n fallback.
- `npx expo export --platform android` — JS bundling smoke test.
- Not verified locally: on-device install/playback (no JDK/Android SDK/adb in
  the dev environment). Use an EAS preview build + a physical Android device.
