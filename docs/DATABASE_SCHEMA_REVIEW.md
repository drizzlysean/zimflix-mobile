# Database schema review (Phase 3)

Sources inspected: website `supabase/migrations/202611190001_create_waitlist.sql` +
`202612100001_platform_core.sql` (697 lines, header: “PROPOSAL ONLY; not applied”),
mobile proposal `docs/supabase-catalogue-schema.sql`, mobile `src/services/catalogue.ts`.
Remote state (probed 2026-12-12): **none of these tables exist yet** (PostgREST 404).
Nothing below has been applied remotely. **Do not apply the mobile proposal** — it is
superseded by platform_core; keep it only as history.

## Verdict
`platform_core.sql` is well-built: additive `if not exists`, UUID PKs, checks, trigram
search indexes, publish/rights-gated RLS, column-level grants for privileged fields,
`private.is_admin()/is_creator()` (profiles.role OR JWT app_metadata), `handle_new_user`
trigger, `set_updated_at` triggers, no seed data. The website already consumes it
(`lib/supabase/*`, `lib/actions/*`, `lib/types/database.ts`). Mobile was remapped to it
this phase (see `SUPABASE_INTEGRATION_PLAN.md`).

## 1. Safe additive changes (apply as-is, after backup)
- `waitlist_signups` migration — insert-only for anon/authenticated, unique email,
  length/format checks. Preserve exactly; never grant anon SELECT.
- platform_core tables/indexes/triggers in full, **with the fixes in §2 applied first**
  in staging.
- Mobile proposal: **nothing to apply** (superseded). Safe parts already adopted in
  spirit: publish-gated reads, owner-gated writes, no engagement counters.

## 2. Changes requiring decisions (before applying)
- **Missing explicit GRANTs** for catalogue tables (`content`, assets, episodes,
  lessons, tracks, albums, playlists, podcasts/episodes, sports, sellers, products,
  creator_profiles, watchlists, watch_history). Only identity/community tables get
  revoke+grant blocks. Confirm Supabase default privileges in staging, or add the
  same explicit pattern for consistency — RLS alone is not a grant.
- **`tracks.album_id` has no FK** (intentional per file comment) — add reviewed FK in staging.
- **No lesson-progress table.** Mobile study progress is device-local; shared accounts
  need e.g. `lesson_progress (user_id, lesson_id, progress, completed)` or extend
  `watch_history`. Decide before multi-device claims.
- **No storage buckets/policies** in SQL — see integration plan §5. Creator uploads
  currently have no client-write path (admin-only assets) — intentional, keep until
  storage + review pipeline exists.
- **Public profile exposure:** `profiles_select using (true)` + column grants expose
  username/full_name/avatar to anon. Acceptable if intended; confirm privacy posture.
- **`marketplace_sellers`/`artists`/`albums`/`creator_profiles` public-read-all** —
  unverified rows are world-readable. Gate on `is_verified` if that matters.
- **Shorts counts:** no counter columns (by design — never fabricate). Mobile displays
  0 until a counts view/RPC exists; decide if/when to add aggregated counts via likes table.
- **`pg_trgm` schema placement** (file's own note) — verify extension lands in `extensions`
  with correct search_path/grants in staging.

## 3. Security-sensitive (review carefully, test in staging)
- `profiles` role elevation: column grants exclude `role` ✅; insert requires
  viewer ✅; admin via `private.is_admin()` or JWT app_metadata (server-set only) ✅.
- `handle_new_user` is SECURITY DEFINER with `search_path=''` ✅; reads
  `full_name`/`language` metadata — mobile alignment done this phase.
- Service role: web-only server client (`lib/supabase/admin.ts`) ✅; never in mobile/EAS
  public env (only publishable key, RLS-enforced).
- `notifications` update restricted to `read_at` column ✅; `reports`/`contact_messages`
  insert-public with checks ✅ (spam/abuse monitoring still needed operationally).
- Waitlist: service-role-only reads via web admin ✅ — preserve verbatim.

## 4. Must not be made
- Do not drop/rename/recreate `waitlist_signups` or loosen its insert-only policy.
- Do not apply mobile `supabase-catalogue-schema.sql` (duplicate/conflicting tables:
  `titles`, `shorts`, `music_tracks`, `sports_videos`, `market_*`, `study_*`).
- Do not seed demo content/accounts, add engagement counters, or enable anon updates
  to catalogue tables.
- Do not expose storage buckets as public-write; do not skip RLS on any new table.

## Mobile mapping gaps closed this phase
`content`/`content_assets`/`content_episodes`, `creator_profiles`, `tracks`+`artists`,
`podcasts`+`podcast_episodes`, `sports_events`, `marketplace_products`+`marketplace_sellers`,
`educational_lessons` (text curriculum/subject → mobile slug), per-user `notifications`.
Remaining gap: lesson progress sync + shorts counts (decisions above).
