# Supabase restoration & shared integration plan (Phases 2, 4, 5)

## Phase 2 diagnosis — the project is ALIVE, the schema is not applied (Inspected)

Verified from this machine on 2026-12-12 (no credentials needed, none requested):

- DNS: `vqsulwwcrirxbymdhdul.supabase.co` resolves (Cloudflare A records). Earlier
  failures were a transient outage/pause window, not permanent loss.
- `GET /auth/v1/settings` with the publishable key → **200**, full auth config returned
  (email provider present). Auth service is available for the shared project.
- `GET /rest/v1/<table>` with the publishable key → **404 PGRST205** for
  `waitlist_signups`, `profiles`, `content`, `educational_lessons`,
  `marketplace_products`, `podcast_episodes`, `titles`, `tracks` — i.e. **none of the
  repo migrations have been applied to this remote project** (or the public schema
  is not exposed to PostgREST). The API key itself is accepted (no 401 on table probes).
- Conclusion: **do not create a second project.** The existing project is healthy;
  what's missing is applying the already-authored migrations:
  `202611190001_create_waitlist.sql` then `202612100001_platform_core.sql`
  (both additive, `if not exists`, no drops — see `DATABASE_SCHEMA_REVIEW.md`).

**User action needed (only items requiring you):** confirm in the Supabase dashboard
that the project shows Active (not paused), then approve applying the two migrations
(staged: backup/snapshot first). Dashboard contents (buckets, edge functions beyond
`waitlist-confirmation`, auth providers beyond email) could not be enumerated without
dashboard/API-admin access — treat as **pending your dashboard check**.

## Shared contract (Implemented in mobile this phase)

One Supabase project serves web + mobile. Mobile now queries the platform schema:

| Mobile feature | Table (platform_core) | Notes |
|---|---|---|
| Play catalogue | `content` (status='published') + `content_assets` | kind film→movie, sports→sport, comedy→movie |
| Episodes | `content_episodes` | subtitles from caption assets |
| Shorts | `content` kind='short' + creator `profiles` embed | like/comment counts not exposed by schema (default 0, honest) |
| Creators | `creator_profiles` | verified flag server-controlled |
| Music | `tracks` + `artists` (rights_status='cleared') | music videos are `content` kind='music_video' |
| Voices | `podcast_episodes` + `podcasts` (is_published) | host/artwork from podcast row |
| Sports | `sports_events` (published + rights cleared) | recorded only |
| Market | `marketplace_products` (active/out_of_stock) + `marketplace_sellers` | checkout still absent by design |
| Study | `educational_lessons` (curriculum/subject text → mobile subject slug) | resources are jsonb on the lesson |
| Notifications | `notifications` (per-user, RLS own rows) | guests get none |
| Identity | `profiles` + `user_preferences` via `handle_new_user` trigger | mobile signup sends `full_name` + `language` metadata (aligned this phase); display-name edits sync best-effort to `profiles.full_name`; preferences row ensured on sign-in without overwriting web choices |

Authorization stays server-side: RLS + `private.is_admin()` / JWT `app_metadata.role`
(platform_core), service-role key only in web server code (`lib/supabase/admin.ts`,
already correct). Mobile keeps local-preview mode whenever env is unset — verified by
design (queries gated on `isSupabaseConfigured`).

## Storage preparation (Phase 5 — designed, not created)

Proposed buckets (create during rollout, **not** in this phase):
`posters` (public read), `videos-private` (signed URLs only), `audio-private`,
`creator-uploads` (private staging → review → publish copy), `course-materials`
(published lessons public-read via RLS-gated listing), `avatars` (public read,
owner-write). Access via `storage.objects` policies mirroring table RLS.
Media pipeline still to build: upload → transcode (HLS renditions) → rights check →
publish. **HLS/transcoding/DRM are not implemented or claimed.**

## Rollout sequence (each step needs your approval before remote changes)
1. Dashboard check + snapshot/backup. 2. Apply waitlist migration. 3. Apply
platform_core (review findings first). 4. Set EAS env vars (preview/production) with
URL + publishable key only. 5. Rebuild preview, verify auth + empty catalogue on device.
6. Create storage buckets + policies. 7. Publish first real content (rights-cleared).
