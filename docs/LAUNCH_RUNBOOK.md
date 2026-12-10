# Launch runbook (owner checklist)

## One-time setup (this Windows machine already has these)

- Android SDK at `%LOCALAPPDATA%\Android\Sdk` (adb, platforms, build-tools).
- Android Studio bundled JDK at `C:\Program Files\Android\Android Studio\jbr`.

## USB device test (repeatable, ~2 min after first build)

```powershell
cd apps\mobile
.\scripts\device-qa.ps1            # build (first time) / install / launch on the connected phone
.\scripts\device-qa.ps1 -Screenshot  # also capture a screenshot + logcat dump to qa-artifacts\
```

Prerequisites on the phone: USB debugging ON, cable trusted (“Allow USB debugging”),
phone unlocked. The script sets `JAVA_HOME`/`ANDROID_HOME` itself — no PATH edits needed.

## Backend activation

1. Restore/create the Supabase project; copy the project URL and **publishable (anon) key**.
2. Review `docs/supabase-catalogue-schema.sql` with the launch-site team (it must
   coexist with the existing `waitlist` table/RLS — it never alters `waitlist`).
3. Run the SQL, then create the `media` storage bucket if/when publishing starts.
4. Local dev: copy `.env.example` → `.env`, fill the two `EXPO_PUBLIC_*` values.
5. EAS builds: `eas secret:create` (or EAS env dashboard) — same two values.
   Never add a service-role key to any `EXPO_PUBLIC_*` variable.

## EAS builds

```bash
eas login
eas build -p android --profile preview     # internal APK for testers (fastest)
eas build -p android --profile production  # AAB for Play Console
```

## Quality gates before any release

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # clean
npm run test        # vitest
npx expo-doctor     # 20/20
```

Then device-smoke the 5 tabs + one playback + one download on a real phone.
