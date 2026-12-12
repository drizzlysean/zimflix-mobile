# Zimflix Mobile — Full Status Report
_Date: 2026-12-12 · Companion docs: `DEVICE_QA_REPORT.md`, `ROADMAP.md`, `LAUNCH_RUNBOOK.md`, `HANDOFF.md`_

## 1. What was asked
Build a production-oriented, Android-first Zimflix mobile app (Expo/React Native) in
`zimflix/apps/mobile/` without modifying the Next.js marketing site: branded design system,
native navigation, onboarding/auth, Home/Discover/Shorts/Study/Profile tabs, Play/Music/
Voices/Sports/Market, players, settings, Android/EAS configuration, tests — with **no
fabricated data** (no invented titles, users, metrics, prices or launch claims).

## 2. What was built (codebase, `apps/mobile`, Expo SDK 58 / RN 0.88 / TS strict)
- **Design system:** Zimflix v1.3 tokens (forest #063B20, emerald #07843E, lime #75F044,
  flag accents, gold #D4AF37), light/dark themes, reduced-motion + haptics, approved gold
  Zimbabwe Bird playmark used exactly (launcher/adaptive/splash/notification icons generated
  from it by script, never redrawn).
- **Onboarding:** welcome → language (English/Shona/isiNdebele, changeable later) →
  interests → account choice → display name. Guest mode is first-class.
- **Auth:** Supabase email/password (sign-in, register, verify-email, forgot/reset), PKCE,
  chunked SecureStore sessions; graceful “not configured” states when backend is absent.
- **Tabs:** Home (hero, destinations, continue-watching/watchlist from local store, honest
  empty catalogue), Discover (search/filters/recent searches), Shorts (full-screen paging
  feed), Study (real ZIMSEC O/A-Level + Cambridge IGCSE/AS/A-Level tree, local progress),
  Profile (guest/account, stats from local data, settings/creator entry points).
- **Destinations:** Play (list/detail/episodes), Music + Voices (background audio),
  Sports (recorded-only), Market (list/detail/cart — checkout deliberately disabled,
  no simulated purchases), Library, Watchlist, Downloads, Notifications,
  Settings (8 sub-screens incl. appearance/language/playback/privacy/data/about with live
  backend-status check), Creator Studio (local drafts only), draft legal pages.
- **Players:** expo-video custom controls (seek, ±10s, speed, mute, fullscreen, resume
  persistence); expo-audio background/lock-screen. No source ⇒ honest empty state.
- **Data layer:** TanStack Query + Zustand (persisted), Supabase catalogue mappers that
  tolerate schema drift; proposed publish-gated schema in `docs/supabase-catalogue-schema.sql`
  (**not applied** — existing `waitlist` table untouched by design).

## 3. How things are set up (this machine & accounts)
- **Repo:** mobile-only git repo at `.../zimflix/apps/mobile`, branch `main`, 4 commits
  (app → docs/runbook → EAS link → QA report). **No git remote** — nothing pushed yet.
- **Node:** v22 / npm 10 (nvm4w). Dependencies installed (Expo SDK 58 lockfile committed).
- **Android SDK:** `%LOCALAPPDATA%\Android\Sdk` (platform-tools/adb, platforms 34–37,
  build-tools 35/36, NDK 27.1 + 28.2, emulator, cmdline-tools). Not on PATH by default —
  scripts set `ANDROID_HOME` per-session.
- **JDK:** none on PATH; Android Studio bundled JBR (OpenJDK 25) at
  `C:\Program Files\Android\Android Studio\jbr` — used as `JAVA_HOME` by scripts.
- **Phone:** itel S666LN (Android 13, arm64-v8a, 720×1612) paired for **wireless adb**
  (pairing persists; endpoint port changes each session — rediscover via
  `adb mdns services` or the IP:port shown on the phone). Galaxy A15 was also seen on USB
  earlier. Wireless adb drops whenever the phone screen locks.
- **EAS/Expo:** account `mrseannyakutira` logged in on this machine. Project
  `@mrseannyakutira/zimflix` (ID `224dda87-a144-4c12-9060-daaa7f722cff`) linked in
  `app.json` (`owner`, `extra.eas.projectId`). `eas.json` profiles: `development`
  (dev-client APK), `preview` (internal APK — **used**), `production` (AAB).
  Signing: EAS auto-generated preview credentials in the cloud (nothing stored locally).
- **Backend env:** `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  are **not set anywhere** → app runs in honest local-preview mode (see §5).
- **Scratch areas (safe to delete):** `C:\zf-mobile` (757 MB project copy made to fight
  Windows path limits), `C:\zf` junction, `scripts/build-detached.ps1` (untracked).

## 4. Build saga — what happened and why EAS won
Local Windows Gradle builds failed five times, **none due to app code**:
1. npm/Maven TLS resets on the slow network (several 20+ min installs).
2. NDK 27.1 download corrupted when interrupted (reinstalled cleanly).
3. Gradle worker-daemon timeouts — machine heavily loaded, stale daemons (fixed with
   `--stop`, `--max-workers=2`, `parallel=false`).
4. Server restarts repeatedly killing foreground/background shells (mitigated with detached
   processes + caches; incremental progress retained each retry).
5. **Windows MAX_PATH (260 chars)** in CMake/Ninja object paths for gesture-handler
   codegen — persisted even from `C:\zf-mobile` and with `CMAKE_OBJECT_PATH_MAX=180`;
   registry long-paths fix needs admin (unavailable).
**Resolution:** EAS cloud build (Linux) — succeeded first attempt.
Build `95710593-64a2-4082-a474-42c77ed0436f` (preview) → APK 107,692,416 bytes →
`adb push` + `pm install` → Success on device → launched (`.MainActivity` resumed).

## 5. Verified vs not verified
**Verified:** typecheck ✅ · lint clean ✅ · unit tests 9/9 ✅ · expo-doctor 20/20 ✅ ·
Android JS bundle export ✅ · EAS cloud build ✅ · APK install on real phone ✅ ·
onboarding screens + Home (dark) rendered on device ✅ (screenshots in repo history/chat).
**Not yet verified:** Discover/Shorts/Study/Profile tab screens on device, playback
(no published content exists), downloads on device, light-theme pass, rotation,
logcat crash scan, greeting-truncation cosmetic fix.

## 6. Current blockers
1. **Supabase project unreachable** (`vqsulwwcrirxbymdhdul.supabase.co` did not resolve) —
   auth/catalogue stay in preview mode until restored and env vars are set.
2. **No published content / media pipeline** — catalogue, lessons, products, storage,
   transcoding and payments do not exist yet; screens correctly show empty states.
3. **No git remote** — work is committed locally only.
4. **Legal** — Terms/Privacy in-app are drafts pending review (required for Play launch).

## 7. Recommended next stage (in order)
1. **Finish device QA (10 min, needs your awake phone):** capture remaining tabs +
   logcat; fix greeting truncation. — _You: keep phone awake on Wireless debugging page._
2. **Restore Supabase + set EAS env vars + apply reviewed schema** (preserve `waitlist`). — _You: restore/create project, send URL + publishable key (never service-role)._
3. **Publish first content** (3–5 rights-cleared titles, one study subject) — start creator
   verification now; it's the long pole. — _You/business._
4. **Push repo to GitHub** once remote exists; then CI (`tsc`, tests, doctor, EAS preview).
5. **Production:** Play Console app, `--profile production` AAB, final privacy policy URL.

## 8. Decisions needed from you
- Supabase: restore the existing project, or create a new one? (New = cleaner, but update web + mobile env.)
- GitHub: create/configure the remote so `main` can be pushed (no force-push).
- Content: who supplies/verifies the first titles and lessons?
- Play Console: enrol (individual/org) — needed before production track.
